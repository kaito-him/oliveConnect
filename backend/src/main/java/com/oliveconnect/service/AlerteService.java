package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Alerte;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.TraitementRequest;
import com.oliveconnect.model.TypeAlerte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.AlerteRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.TypeAlerteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.AlerteView;
import com.oliveconnect.view.AlerteViewList;
import com.oliveconnect.xml.XmlMapper;
import com.oliveconnect.xml.XmlStore;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AlerteService {

    private static final String OBJET = "ALERTE";

    private final AlerteRepository alerteRepository;
    private final TypeAlerteRepository typeAlerteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final HistoriqueService historiqueService;
    private final NotificationService notificationService;
    private final XmlStore store;
    private final XmlMapper xmlMapper;
    private final RecolteRepository recolteRepository;

    public AlerteService(AlerteRepository alerteRepository,
                         TypeAlerteRepository typeAlerteRepository,
                         VergerRepository vergerRepository,
                         UtilisateurRepository utilisateurRepository,
                         HistoriqueService historiqueService,
                         NotificationService notificationService,
                         XmlStore store,
                         XmlMapper xmlMapper,
                         RecolteRepository recolteRepository) {
        this.alerteRepository = alerteRepository;
        this.typeAlerteRepository = typeAlerteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.historiqueService = historiqueService;
        this.notificationService = notificationService;
        this.store = store;
        this.xmlMapper = xmlMapper;
        this.recolteRepository = recolteRepository;
    }

    // ── Signaler ─────────────────────────────────────────────────────────────

    public AlerteView signaler(Alerte req) {
        AuthContext.CurrentUser me = AuthContext.current();

        // 1. Verger belongs to this farmer
        Verger verger = req.getVergerId() == null ? null
                : vergerRepository.findById(req.getVergerId()).orElse(null);
        if (verger == null || !me.getId().equals(verger.getAgriculteurId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Verger introuvable");
        }

        // 2. typeCode exists and is actif
        TypeAlerte type = typeAlerteRepository.findByCode(req.getTypeCode()).orElse(null);
        if (type == null || !type.isActif()) {
            throw invalid("Le code de type d'alerte est invalide ou inactif",
                    "typeCode : " + req.getTypeCode());
        }

        // 3. description 5-500 chars
        String desc = req.getDescription() == null ? "" : req.getDescription().trim();
        if (desc.length() < 5 || desc.length() > 500) {
            throw invalid("La description doit contenir entre 5 et 500 caractères",
                    "description : longueur " + desc.length());
        }

        // 4. latitude/longitude required and valid
        double lat = req.getLatitude();
        double lng = req.getLongitude();
        if (!isValidLat(lat) || !isValidLng(lng)) {
            throw invalid("La latitude et la longitude sont obligatoires et doivent être valides",
                    "latitude/longitude : valeur hors limites");
        }

        // Build entity
        Alerte a = new Alerte();
        a.setVergerId(verger.getId());
        a.setAgriculteurId(me.getId());
        a.setTypeCode(type.getCode());
        a.setDescription(desc);
        a.setLatitude(lat);
        a.setLongitude(lng);
        a.setStatut("NOUVELLE");
        a.setDateSignalement(Dates.nowIso());

        alerteRepository.save(a);

        historiqueService.record(OBJET, a.getId(), "NOUVELLE", null);

        store.putDocument("exports/alertes/" + a.getId() + ".xml", xmlMapper.toXml(a), "alerte.xsd");

        boolean haute = "MATURITE_OPTIMALE".equals(type.getCode()) || "PLUIE".equals(type.getCode());
        notificationService.notifyRole(Role.RESPONSABLE_COLLECTE,
                "Nouvelle alerte « " + type.getLibelle() + " » signalée par " + me.getNomComplet()
                        + " — verger " + verger.getNom(),
                haute ? "HAUTE" : "NORMALE");

        return toView(a);
    }

    // ── Traitement (Prompt 13) ────────────────────────────────────────────────

    public AlerteView prendreEnCharge(String id) {
        AuthContext.CurrentUser me = AuthContext.current();
        Alerte a = findForTransition(id, "NOUVELLE");
        a.setStatut("EN_COURS_DE_TRAITEMENT");
        a.setResponsableId(me.getId());
        alerteRepository.save(a);
        historiqueService.record(OBJET, a.getId(), "EN_COURS_DE_TRAITEMENT", null);
        notifyFarmer(a, "Votre alerte sur le verger " + vergerNom(a) + " est prise en charge.");
        return toView(a);
    }

    public AlerteView cloturer(String id, TraitementRequest req) {
        String commentaire = req == null ? null : req.getCommentaire();
        if (commentaire == null || commentaire.isBlank()) {
            throw invalid("Le commentaire de clôture est obligatoire", "commentaire : obligatoire");
        }
        Alerte a = findForTransition(id, "EN_COURS_DE_TRAITEMENT");
        a.setStatut("TRAITEE");
        a.setCommentaireTraitement(commentaire.trim());
        alerteRepository.save(a);
        historiqueService.record(OBJET, a.getId(), "TRAITEE", commentaire.trim());
        notifyFarmer(a, "Votre alerte sur le verger " + vergerNom(a) + " a été clôturée : " + commentaire.trim());
        return toView(a);
    }

    public AlerteView rejeter(String id, TraitementRequest req) {
        String motif = req == null ? null : req.getMotif();
        if (motif == null || motif.isBlank()) {
            throw invalid("Le motif de rejet est obligatoire", "motif : obligatoire");
        }
        Alerte a = findForAnyTransition(id, List.of("NOUVELLE", "EN_COURS_DE_TRAITEMENT"));
        a.setStatut("REJETEE");
        a.setMotifRejet(motif.trim());
        alerteRepository.save(a);
        historiqueService.record(OBJET, a.getId(), "REJETEE", motif.trim());
        notifyFarmer(a, "Votre alerte sur le verger " + vergerNom(a) + " a été rejetée. Motif : " + motif.trim());
        return toView(a);
    }

    public AlerteView transformerEnCollecteUrgente(String id, TraitementRequest req) {
        double quantite = req == null ? 0 : req.getQuantiteEstimeeKg();
        if (!(quantite > 0)) {
            throw invalid("La quantité estimée doit être strictement positive", "quantiteEstimeeKg : obligatoire");
        }

        Alerte a = findForTransition(id, "EN_COURS_DE_TRAITEMENT");

        // Check no active recolte already on this verger
        if (recolteRepository.existsActiveForVerger(a.getVergerId())) {
            throw new ApiException(HttpStatus.CONFLICT, "RECOLTE_ACTIVE",
                    "Une récolte est déjà active sur ce verger");
        }

        // Map alerte typeCode → recolte motif
        String motifRecolte = switch (a.getTypeCode()) {
            case "MATURITE_OPTIMALE" -> "MATURITE_AVANCEE";
            case "PLUIE" -> "PLUIE_ANNONCEE";
            default -> "AUTRE";
        };

        Recolte r = new Recolte();
        r.setVergerId(a.getVergerId());
        r.setAgriculteurId(a.getAgriculteurId());
        r.setType("URGENTE");
        r.setMotif(motifRecolte);
        r.setQuantiteEstimeeKg(quantite);
        r.setStatut("VALIDEE");
        r.setDateDeclaration(Dates.nowIso());
        r.setAlerteId(a.getId());

        a.setStatut("TRAITEE");
        a.setRecolteId(null); // will be set after r gets its id via batch

        // Write both atomically; recolte id assigned in batch.save
        final Alerte alerteFinal = a;
        final Recolte recolteFinal = r;
        store.atomically(batch -> {
            batch.save(recolteFinal);
            alerteFinal.setRecolteId(recolteFinal.getId());
            batch.save(alerteFinal);
        });

        historiqueService.record(OBJET, a.getId(), "TRAITEE", "Transformée en récolte urgente");
        historiqueService.record("RECOLTE", r.getId(), "VALIDEE", "Créée depuis alerte " + a.getId());

        notifyFarmer(a, "Votre alerte sur le verger " + vergerNom(a)
                + " a été transformée en récolte urgente (VALIDÉE).");

        return toView(a);
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public AlerteViewList list(String statut) {
        AuthContext.CurrentUser me = AuthContext.current();
        List<Alerte> source = (me.getRole() == Role.AGRICULTEUR)
                ? alerteRepository.findByAgriculteurId(me.getId())
                : alerteRepository.findAll();

        Names names = new Names();
        List<AlerteView> views = source.stream()
                .filter(a -> statut == null || statut.isBlank() || statut.equals(a.getStatut()))
                .sorted(Comparator.comparing(Alerte::getDateSignalement,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(a -> toView(a, names))
                .collect(Collectors.toList());
        return new AlerteViewList(views);
    }

    public AlerteView get(String id) {
        return toView(findVisible(id));
    }

    public String getArchivedXml(String id) {
        findVisible(id);
        return store.getDocument("exports/alertes/" + id + ".xml")
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Document d'alerte introuvable"));
    }

    // ── Internals ─────────────────────────────────────────────────────────────

    private Alerte findForTransition(String id, String requiredStatut) {
        Alerte a = alerteRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Alerte introuvable"));
        if (!requiredStatut.equals(a.getStatut())) {
            throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                    "Transition impossible depuis le statut " + a.getStatut());
        }
        return a;
    }

    private Alerte findForAnyTransition(String id, List<String> allowedStatuts) {
        Alerte a = alerteRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Alerte introuvable"));
        if (!allowedStatuts.contains(a.getStatut())) {
            throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                    "Transition impossible depuis le statut " + a.getStatut());
        }
        return a;
    }

    private void notifyFarmer(Alerte a, String message) {
        notificationService.notifyUser(a.getAgriculteurId(), message, "NORMALE");
    }

    private String vergerNom(Alerte a) {
        return vergerRepository.findById(a.getVergerId()).map(Verger::getNom).orElse("");
    }

    private Alerte findVisible(String id) {
        AuthContext.CurrentUser me = AuthContext.current();
        Alerte a = alerteRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Alerte introuvable"));
        if (me.getRole() == Role.AGRICULTEUR && !me.getId().equals(a.getAgriculteurId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Alerte introuvable");
        }
        return a;
    }

    private AlerteView toView(Alerte a) {
        return toView(a, new Names());
    }

    private AlerteView toView(Alerte a, Names n) {
        String vergerNom = n.vergerNom(a.getVergerId());
        String agriculteurNom = n.agriculteurNom(a.getAgriculteurId());
        String typeLibelle = n.typeLibelle(a.getTypeCode());
        return AlerteView.from(a, vergerNom, agriculteurNom, typeLibelle);
    }

    private static boolean isValidLat(double lat) {
        return lat >= -90 && lat <= 90;
    }

    private static boolean isValidLng(double lng) {
        return lng >= -180 && lng <= 180;
    }

    private static ApiException invalid(String message, String detail) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, List.of(detail));
    }

    /** Lazily cached lookups to avoid N repository scans per list item. */
    private class Names {
        private Map<String, String> vergerNoms;
        private Map<String, String> agriculteurNoms;
        private Map<String, String> typeLibelles;

        String vergerNom(String id) {
            if (vergerNoms == null) {
                vergerNoms = vergerRepository.findAll().stream()
                        .collect(Collectors.toMap(Verger::getId, Verger::getNom, (a, b) -> a));
            }
            return vergerNoms.getOrDefault(id, "");
        }

        String agriculteurNom(String id) {
            if (agriculteurNoms == null) {
                agriculteurNoms = utilisateurRepository.findAll().stream()
                        .collect(Collectors.toMap(Utilisateur::getId,
                                u -> u.getPrenom() + " " + u.getNom(), (a, b) -> a));
            }
            return agriculteurNoms.getOrDefault(id, "");
        }

        String typeLibelle(String code) {
            if (typeLibelles == null) {
                typeLibelles = typeAlerteRepository.findAll().stream()
                        .collect(Collectors.toMap(TypeAlerte::getCode, TypeAlerte::getLibelle, (a, b) -> a));
            }
            return typeLibelles.getOrDefault(code, code);
        }
    }
}
