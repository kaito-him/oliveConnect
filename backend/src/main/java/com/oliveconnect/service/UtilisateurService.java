package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.CompteRequest;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.SessionRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.view.UtilisateurView;
import com.oliveconnect.view.UtilisateurViewList;
import com.oliveconnect.xml.XmlStore;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UtilisateurService {

    private static final Set<String> STATUTS = Set.of("EN_ATTENTE", "ACTIF", "DESACTIVE", "REFUSE");
    private static final String ADMIN = Role.ADMINISTRATEUR.name();

    /** Serialises account changes so the "last administrator" checks cannot race. */
    private final Object lock = new Object();

    private final UtilisateurRepository utilisateurRepository;
    private final SessionRepository sessionRepository;
    private final NotificationService notificationService;
    private final XmlStore store;

    public UtilisateurService(UtilisateurRepository utilisateurRepository,
                              SessionRepository sessionRepository,
                              NotificationService notificationService,
                              XmlStore store) {
        this.utilisateurRepository = utilisateurRepository;
        this.sessionRepository = sessionRepository;
        this.notificationService = notificationService;
        this.store = store;
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public UtilisateurViewList list(String statut, String role, String q) {
        if (isSet(statut) && !STATUTS.contains(statut)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Filtre de statut invalide", List.of("statut : " + statut));
        }
        if (isSet(role) && !isRole(role)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Filtre de rôle invalide", List.of("role : " + role));
        }
        String needle = isSet(q) ? q.trim().toLowerCase(Locale.ROOT) : null;

        List<UtilisateurView> views = utilisateurRepository.findAll().stream()
                .filter(u -> !isSet(statut) || statut.equals(u.getStatut()))
                .filter(u -> !isSet(role) || role.equals(u.getRole()))
                .filter(u -> needle == null
                        || contains(u.getNom(), needle)
                        || contains(u.getPrenom(), needle)
                        || contains(u.getEmail(), needle))
                .sorted(Comparator.comparing(Utilisateur::getDateCreation,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(UtilisateurView::from)
                .collect(Collectors.toList());
        return new UtilisateurViewList(views);
    }

    public UtilisateurView get(String id) {
        return UtilisateurView.from(find(id));
    }

    // ── Create / update ──────────────────────────────────────────────────────

    public UtilisateurView create(CompteRequest req) {
        String password = req.getMotDePasse();
        if (password == null || password.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Le mot de passe est obligatoire à la création",
                    List.of("motDePasse : obligatoire à la création"));
        }
        if (password.chars().noneMatch(Character::isLetter) || password.chars().noneMatch(Character::isDigit)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "WEAK_PASSWORD",
                    "Le mot de passe est trop faible",
                    List.of("Le mot de passe doit contenir au moins une lettre et un chiffre"));
        }
        String email = req.getEmail().trim();
        synchronized (lock) {
            if (utilisateurRepository.findByEmail(email).isPresent()) {
                throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED",
                        "Cette adresse e-mail est déjà utilisée", List.of("email : adresse déjà utilisée"));
            }
            Utilisateur u = new Utilisateur();
            u.setEmail(email);
            applyProfile(u, req);
            u.setStatut("ACTIF");
            u.setMotDePasseHash(PasswordHasher.hash(password));
            u.setDateCreation(Dates.nowIso());
            return UtilisateurView.from(utilisateurRepository.save(u));
        }
    }

    /** Email is immutable and the password is not changed here: both are ignored if sent. */
    public UtilisateurView update(String id, CompteRequest req) {
        synchronized (lock) {
            Utilisateur u = find(id);
            if (ADMIN.equals(u.getRole()) && !ADMIN.equals(req.getRole())) {
                guardAdminLoss(u);
            }
            applyProfile(u, req);
            return UtilisateurView.from(utilisateurRepository.save(u));
        }
    }

    // ── Status transitions ───────────────────────────────────────────────────

    public UtilisateurView valider(String id, String newRole) {
        synchronized (lock) {
            Utilisateur u = find(id);
            requireStatut(u, "EN_ATTENTE", "valider");
            if (newRole != null) u.setRole(newRole);
            u.setStatut("ACTIF");
            utilisateurRepository.save(u);
            notificationService.notifyUser(u.getId(),
                    "Votre inscription a été validée. Vous pouvez maintenant vous connecter.", "NORMALE");
            return UtilisateurView.from(u);
        }
    }

    public UtilisateurView refuser(String id) {
        synchronized (lock) {
            Utilisateur u = find(id);
            requireStatut(u, "EN_ATTENTE", "refuser");
            u.setStatut("REFUSE");
            utilisateurRepository.save(u);
            notificationService.notifyUser(u.getId(), "Votre demande d'inscription a été refusée.", "NORMALE");
            return UtilisateurView.from(u);
        }
    }

    public UtilisateurView desactiver(String id) {
        synchronized (lock) {
            Utilisateur u = find(id);
            requireStatut(u, "ACTIF", "désactiver");
            guardAdminLoss(u);
            u.setStatut("DESACTIVE");
            List<Session> sessions = sessionRepository.findByUtilisateurId(u.getId());
            store.atomically(batch -> {
                batch.save(u);
                sessions.forEach(s -> batch.delete(Session.class, s.getId()));
            });
            notificationService.notifyUser(u.getId(), "Votre compte a été désactivé.", "NORMALE");
            return UtilisateurView.from(u);
        }
    }

    public UtilisateurView reactiver(String id) {
        synchronized (lock) {
            Utilisateur u = find(id);
            requireStatut(u, "DESACTIVE", "réactiver");
            u.setStatut("ACTIF");
            utilisateurRepository.save(u);
            return UtilisateurView.from(u);
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Called when an ACTIF-or-not administrator is about to be deactivated or demoted.
     * The last active administrator is always protected; so is the acting administrator.
     */
    private void guardAdminLoss(Utilisateur target) {
        if (!ADMIN.equals(target.getRole())) return;
        if ("ACTIF".equals(target.getStatut())) {
            long otherActiveAdmins = utilisateurRepository.findByRole(ADMIN).stream()
                    .filter(a -> "ACTIF".equals(a.getStatut()) && !a.getId().equals(target.getId()))
                    .count();
            if (otherActiveAdmins == 0) {
                throw new ApiException(HttpStatus.CONFLICT, "LAST_ADMIN",
                        "Impossible : il doit rester au moins un administrateur actif");
            }
        }
        AuthContext.CurrentUser me = AuthContext.current();
        if (me != null && me.getId().equals(target.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "SELF_ACTION_FORBIDDEN",
                    "Vous ne pouvez pas désactiver ou rétrograder votre propre compte");
        }
    }

    private void applyProfile(Utilisateur u, CompteRequest req) {
        u.setNom(req.getNom().trim());
        u.setPrenom(req.getPrenom().trim());
        u.setTelephone(req.getTelephone().trim());
        String commune = req.getCommune() == null ? "" : req.getCommune().trim();
        u.setCommune(commune.isEmpty() ? null : commune);
        u.setRole(req.getRole());
    }

    private void requireStatut(Utilisateur u, String expected, String action) {
        if (!expected.equals(u.getStatut())) {
            throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                    "Impossible de " + action + " ce compte : statut actuel « " + u.getStatut() + " »");
        }
    }

    private Utilisateur find(String id) {
        return utilisateurRepository.findById(id).orElseThrow(() ->
                new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Compte introuvable"));
    }

    private static boolean isSet(String s) {
        return s != null && !s.isBlank();
    }

    private static boolean isRole(String s) {
        for (Role r : Role.values()) if (r.name().equals(s)) return true;
        return false;
    }

    private static boolean contains(String field, String needleLower) {
        return field != null && field.toLowerCase(Locale.ROOT).contains(needleLower);
    }
}
