package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.DecisionRequest;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.RecolteView;
import com.oliveconnect.view.RecolteViewList;
import com.oliveconnect.xml.XmlMapper;
import com.oliveconnect.xml.XmlStore;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RecolteService {

    private static final Set<String> STATUTS = Set.of("DECLAREE", "COMPLEMENT_DEMANDE", "VALIDEE", "REFUSEE",
            "PLANIFIEE", "EN_COURS", "RECOLTEE", "ANNULEE");
    private static final String OBJET = "RECOLTE";

    /** Serialises declarations and decisions so the one-active-récolte-per-verger rule cannot race. */
    private final Object lock = new Object();

    private final RecolteRepository recolteRepository;
    private final VergerRepository vergerRepository;
    private final VarieteRepository varieteRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final HistoriqueService historiqueService;
    private final NotificationService notificationService;
    private final XmlStore store;
    private final XmlMapper xmlMapper;

    public RecolteService(RecolteRepository recolteRepository,
                          VergerRepository vergerRepository,
                          VarieteRepository varieteRepository,
                          UtilisateurRepository utilisateurRepository,
                          HistoriqueService historiqueService,
                          NotificationService notificationService,
                          XmlStore store,
                          XmlMapper xmlMapper) {
        this.recolteRepository = recolteRepository;
        this.vergerRepository = vergerRepository;
        this.varieteRepository = varieteRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.historiqueService = historiqueService;
        this.notificationService = notificationService;
        this.store = store;
        this.xmlMapper = xmlMapper;
    }

    // ── Declaration (Prompt 5) ───────────────────────────────────────────────

    public RecolteView declarer(Recolte req) {
        AuthContext.CurrentUser me = AuthContext.current();

        // 1. verger exists and belongs to the farmer
        Verger verger = req.getVergerId() == null ? null : vergerRepository.findById(req.getVergerId()).orElse(null);
        if (verger == null || !me.getId().equals(verger.getAgriculteurId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Verger introuvable");
        }

        // 2. type-specific rules
        boolean urgente = "URGENTE".equals(req.getType());
        if (!urgente) {
            if (req.getDateSouhaitee() == null || req.getDateSouhaitee().isBlank()) {
                throw invalid("La date souhaitée est obligatoire pour une récolte planifiée",
                        "dateSouhaitee : obligatoire");
            }
            LocalDate date;
            try {
                date = Dates.parseDate(req.getDateSouhaitee());
            } catch (Exception e) {
                throw invalid("La date souhaitée est invalide", "dateSouhaitee : format AAAA-MM-JJ attendu");
            }
            if (date.isBefore(LocalDate.now())) {
                throw invalid("La date souhaitée est passée : choisissez aujourd'hui ou une date ultérieure",
                        "date passée");
            }
        } else if (req.getMotif() == null || req.getMotif().isBlank()) {
            throw invalid("Le motif est obligatoire pour une récolte urgente", "motif : obligatoire");
        }

        // 3. quantity
        if (!(req.getQuantiteEstimeeKg() > 0)) {
            throw invalid("La quantité estimée doit être strictement positive",
                    "quantité négative ou nulle");
        }

        synchronized (lock) {
            // 4. no active récolte on this verger
            recolteRepository.findActiveForVerger(verger.getId()).ifPresent(existing -> {
                throw new ApiException(HttpStatus.CONFLICT, "RECOLTE_ACTIVE",
                        "Une récolte est déjà active sur ce verger", List.of(existing.getId()));
            });

            Recolte r = new Recolte();
            r.setVergerId(verger.getId());
            r.setAgriculteurId(me.getId());
            r.setType(urgente ? "URGENTE" : "PLANIFIEE");
            r.setDateSouhaitee(urgente ? null : req.getDateSouhaitee());
            r.setMotif(urgente ? req.getMotif() : null);
            r.setQuantiteEstimeeKg(req.getQuantiteEstimeeKg());
            r.setRemarques(blankToNull(req.getRemarques()));
            r.setStatut("DECLAREE");
            r.setDateDeclaration(Dates.nowIso());
            recolteRepository.save(r);

            historiqueService.record(OBJET, r.getId(), "DECLAREE", null);

            // archived, XSD-validated document
            store.putDocument("exports/declarations/" + r.getId() + ".xml", xmlMapper.toXml(r), "recolte.xsd");

            notificationService.notifyRole(Role.RESPONSABLE_COLLECTE,
                    (urgente ? "Nouvelle demande de récolte URGENTE" : "Nouvelle demande de récolte")
                            + " de " + me.getNomComplet() + " — verger " + verger.getNom()
                            + " (" + formatKg(r.getQuantiteEstimeeKg()) + " kg)",
                    urgente ? "HAUTE" : "NORMALE");
            return toView(r);
        }
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public RecolteViewList list(String vergerId, String statut, String tri) {
        if (statut != null && !statut.isBlank() && !STATUTS.contains(statut)) {
            throw invalid("Filtre de statut invalide", "statut : " + statut);
        }
        AuthContext.CurrentUser me = AuthContext.current();
        List<Recolte> source = me.getRole() == Role.AGRICULTEUR
                ? recolteRepository.findByAgriculteurId(me.getId())
                : recolteRepository.findAll();

        Comparator<Recolte> byDeclarationDesc = Comparator.comparing(Recolte::getDateDeclaration,
                Comparator.nullsLast(Comparator.reverseOrder()));
        Comparator<Recolte> order = byDeclarationDesc;
        if ("priorite".equals(tri) && me.getRole() != Role.AGRICULTEUR) {
            order = Comparator.<Recolte, Integer>comparing(r -> "URGENTE".equals(r.getType()) ? 0 : 1)
                    .thenComparing(Recolte::getDateDeclaration, Comparator.nullsLast(Comparator.naturalOrder()));
        }

        Names names = new Names();
        List<RecolteView> views = source.stream()
                .filter(r -> vergerId == null || vergerId.isBlank() || vergerId.equals(r.getVergerId()))
                .filter(r -> statut == null || statut.isBlank() || statut.equals(r.getStatut()))
                .sorted(order)
                .map(r -> toView(r, names))
                .collect(Collectors.toList());
        return new RecolteViewList(views);
    }

    public RecolteView get(String id) {
        return toView(findVisible(id));
    }

    public String getArchivedXml(String id) {
        findVisible(id);
        return store.getDocument("exports/declarations/" + id + ".xml")
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Document de déclaration introuvable"));
    }

    // ── Decisions (Prompt 6) ─────────────────────────────────────────────────

    public RecolteView valider(String id) {
        synchronized (lock) {
            Recolte r = findForDecision(id, "valider", DECISION_OPEN);
            r.setStatut("VALIDEE");
            recolteRepository.save(r);
            historiqueService.record(OBJET, r.getId(), "VALIDEE", null);
            notifyFarmer(r, "Votre demande de récolte pour le verger " + vergerNom(r) + " a été acceptée.");
            return toView(r);
        }
    }

    public RecolteView refuser(String id, DecisionRequest body) {
        String motif = body == null ? null : body.getMotif();
        if (motif == null || motif.isBlank()) {
            throw invalid("Le motif du refus est obligatoire", "motif : obligatoire");
        }
        synchronized (lock) {
            Recolte r = findForDecision(id, "refuser", DECISION_OPEN);
            r.setStatut("REFUSEE");
            r.setMotifRefus(motif.trim());
            recolteRepository.save(r);
            historiqueService.record(OBJET, r.getId(), "REFUSEE", motif.trim());
            notifyFarmer(r, "Votre demande de récolte pour le verger " + vergerNom(r)
                    + " a été refusée. Motif : " + motif.trim());
            return toView(r);
        }
    }

    public RecolteView demanderComplement(String id, DecisionRequest body) {
        String message = body == null ? null : body.getMessage();
        if (message == null || message.isBlank()) {
            throw invalid("Le message de demande de complément est obligatoire", "message : obligatoire");
        }
        synchronized (lock) {
            Recolte r = findForDecision(id, "demander un complément pour", Set.of("DECLAREE"));
            r.setStatut("COMPLEMENT_DEMANDE");
            r.setMessageComplement(message.trim());
            recolteRepository.save(r);
            historiqueService.record(OBJET, r.getId(), "COMPLEMENT_DEMANDE", message.trim());
            notifyFarmer(r, "Un complément d'information est demandé pour votre récolte sur le verger "
                    + vergerNom(r) + " : " + message.trim());
            return toView(r);
        }
    }

    // ── Internals ────────────────────────────────────────────────────────────

    private static final Set<String> DECISION_OPEN = Set.of("DECLAREE", "COMPLEMENT_DEMANDE");

    private Recolte findForDecision(String id, String action, Set<String> allowedFrom) {
        Recolte r = recolteRepository.findById(id).orElseThrow(RecolteService::notFound);
        if (!allowedFrom.contains(r.getStatut())) {
            throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                    "Impossible de " + action + " une récolte au statut " + r.getStatut(),
                    List.of("statut : " + r.getStatut()));
        }
        return r;
    }

    private void notifyFarmer(Recolte r, String message) {
        notificationService.notifyUser(r.getAgriculteurId(), message, "NORMALE");
    }

    private String vergerNom(Recolte r) {
        return vergerRepository.findById(r.getVergerId()).map(Verger::getNom).orElse("");
    }

    private Recolte findVisible(String id) {
        AuthContext.CurrentUser me = AuthContext.current();
        Recolte r = recolteRepository.findById(id).orElseThrow(RecolteService::notFound);
        if (me.getRole() == Role.AGRICULTEUR && !me.getId().equals(r.getAgriculteurId())) {
            throw notFound();
        }
        return r;
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Récolte introuvable");
    }

    private static ApiException invalid(String message, String detail) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, List.of(detail));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static String formatKg(double kg) {
        return kg == Math.rint(kg) ? String.valueOf((long) kg) : String.valueOf(kg);
    }

    private RecolteView toView(Recolte r) {
        return toView(r, new Names());
    }

    private RecolteView toView(Recolte r, Names n) {
        Verger verger = n.verger(r.getVergerId());
        String varieteNom = verger == null ? null : n.variete(verger.getVarieteId());
        return RecolteView.from(r, verger == null ? null : verger.getNom(), varieteNom,
                n.agriculteur(r.getAgriculteurId()), null);
    }

    /** Lazily cached lookups so a list is not N repository scans per name. */
    private class Names {
        private Map<String, Verger> vergers;
        private Map<String, String> varietes;
        private Map<String, String> agriculteurs;

        Verger verger(String id) {
            if (vergers == null) {
                vergers = vergerRepository.findAll().stream()
                        .collect(Collectors.toMap(Verger::getId, v -> v, (a, b) -> a));
            }
            return vergers.get(id);
        }

        String variete(String id) {
            if (varietes == null) {
                varietes = varieteRepository.findAll().stream()
                        .collect(Collectors.toMap(Variete::getId, Variete::getNom, (a, b) -> a));
            }
            return varietes.get(id);
        }

        String agriculteur(String id) {
            if (agriculteurs == null) {
                agriculteurs = utilisateurRepository.findAll().stream()
                        .collect(Collectors.toMap(Utilisateur::getId,
                                u -> u.getPrenom() + " " + u.getNom(), (a, b) -> a));
            }
            return agriculteurs.get(id);
        }
    }
}
