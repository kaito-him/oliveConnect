package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Ids;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.LoginRequest;
import com.oliveconnect.model.ProfileRequest;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.SessionRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.view.SessionView;
import com.oliveconnect.view.UtilisateurView;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private static final Duration LOCK_DURATION = Duration.ofMinutes(5);
    private static final String BAD_CREDENTIALS_MSG = "Email ou mot de passe incorrect";
    // Used to spend the same hashing time when the email is unknown.
    private static final String DUMMY_HASH = PasswordHasher.hash("dummy-password-for-timing");

    private static final class Attempts {
        int failures;
        Instant lockedUntil;
    }

    private final ConcurrentHashMap<String, Attempts> attempts = new ConcurrentHashMap<>();

    private final UtilisateurRepository utilisateurRepository;
    private final SessionRepository sessionRepository;
    private final ParametreService parametreService;

    public AuthService(UtilisateurRepository utilisateurRepository,
                       SessionRepository sessionRepository,
                       ParametreService parametreService) {
        this.utilisateurRepository = utilisateurRepository;
        this.sessionRepository = sessionRepository;
        this.parametreService = parametreService;
    }

    public SessionView login(LoginRequest request) {
        String key = request.getEmail().trim().toLowerCase(Locale.ROOT);

        checkNotLocked(key);

        Optional<Utilisateur> userOpt = utilisateurRepository.findByEmail(request.getEmail().trim());
        boolean passwordOk;
        if (userOpt.isPresent()) {
            passwordOk = PasswordHasher.verify(request.getMotDePasse(), userOpt.get().getMotDePasseHash());
        } else {
            PasswordHasher.verify(request.getMotDePasse(), DUMMY_HASH);
            passwordOk = false;
        }

        if (!passwordOk) {
            registerFailure(key);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", BAD_CREDENTIALS_MSG);
        }

        Utilisateur user = userOpt.get();
        switch (String.valueOf(user.getStatut())) {
            case "ACTIF" -> { }
            case "EN_ATTENTE" -> throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_PENDING",
                    "Votre inscription est en attente de validation par l'administrateur");
            case "REFUSE" -> throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_REFUSED",
                    "Votre inscription a été refusée");
            default -> throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED",
                    "Votre compte est désactivé");
        }

        attempts.remove(key);
        deleteExpiredSessions();

        Session session = new Session();
        session.setId(Ids.newId());
        session.setUtilisateurId(user.getId());
        session.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(),
                parametreService.get().getDureeSessionHeures()));
        sessionRepository.save(session);

        return new SessionView(session.getId(), session.getExpiresAt(), UtilisateurView.from(user));
    }

    public void logout(String token) {
        if (token != null) {
            sessionRepository.deleteById(token);
        }
    }

    public UtilisateurView me(String utilisateurId) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                        "Utilisateur introuvable"));
        return UtilisateurView.from(user);
    }

    /**
     * Lets the authenticated user change their own e-mail and/or password.
     * <ul>
     *   <li>If a new e-mail is supplied it must not already be used by another account.</li>
     *   <li>If a new password is supplied the current password must be provided and correct.</li>
     *   <li>At least one of the two changes must be requested.</li>
     * </ul>
     */
    public UtilisateurView updateProfile(String utilisateurId, ProfileRequest req) {
        Utilisateur user = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED",
                        "Utilisateur introuvable"));

        boolean changeEmail    = req.getEmail() != null && !req.getEmail().isBlank();
        boolean changePassword = req.getNouveauMotDePasse() != null && !req.getNouveauMotDePasse().isBlank();

        if (!changeEmail && !changePassword) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Aucune modification demandée. Renseignez un nouvel e-mail ou un nouveau mot de passe.");
        }

        // ── Password change ───────────────────────────────────────────────────
        if (changePassword) {
            String ancien = req.getAncienMotDePasse();
            if (ancien == null || ancien.isBlank()) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                        "Le mot de passe actuel est requis pour changer le mot de passe.",
                        java.util.List.of("ancienMotDePasse : obligatoire"));
            }
            if (!PasswordHasher.verify(ancien, user.getMotDePasseHash())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS",
                        "Le mot de passe actuel est incorrect.");
            }
            String nouveau = req.getNouveauMotDePasse();
            if (nouveau.chars().noneMatch(Character::isLetter) || nouveau.chars().noneMatch(Character::isDigit)) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "WEAK_PASSWORD",
                        "Le nouveau mot de passe est trop faible.",
                        java.util.List.of("Le mot de passe doit contenir au moins une lettre et un chiffre"));
            }
            user.setMotDePasseHash(PasswordHasher.hash(nouveau));
        }

        // ── E-mail change ─────────────────────────────────────────────────────
        if (changeEmail) {
            String newEmail = req.getEmail().trim();
            boolean takenByOther = utilisateurRepository.findByEmail(newEmail)
                    .filter(other -> !other.getId().equals(utilisateurId))
                    .isPresent();
            if (takenByOther) {
                throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED",
                        "Cette adresse e-mail est déjà utilisée.",
                        java.util.List.of("email : adresse déjà utilisée"));
            }
            user.setEmail(newEmail);
        }

        utilisateurRepository.save(user);
        return UtilisateurView.from(user);
    }

    private void checkNotLocked(String key) {
        Attempts a = attempts.get(key);
        if (a == null) return;
        synchronized (a) {
            if (a.lockedUntil != null) {
                if (Instant.now().isBefore(a.lockedUntil)) {
                    throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_ATTEMPTS",
                            "Trop de tentatives échouées. Réessayez dans quelques minutes.");
                }
                attempts.remove(key, a); // lock elapsed: start fresh
            }
        }
    }

    private void registerFailure(String key) {
        int max = Math.max(1, parametreService.get().getMaxEssaisConnexion());
        Attempts a = attempts.computeIfAbsent(key, k -> new Attempts());
        synchronized (a) {
            a.failures++;
            if (a.failures >= max) {
                a.lockedUntil = Instant.now().plus(LOCK_DURATION);
            }
        }
    }

    private void deleteExpiredSessions() {
        String now = Dates.nowIso();
        for (Session s : sessionRepository.findAll()) {
            // ISO local date-times with seconds compare correctly as strings
            if (s.getExpiresAt() == null || s.getExpiresAt().compareTo(now) < 0) {
                sessionRepository.deleteById(s.getId());
            }
        }
    }
}
