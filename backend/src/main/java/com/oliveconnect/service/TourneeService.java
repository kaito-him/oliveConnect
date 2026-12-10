package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Ids;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.ProgressRequest;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Reservation;
import com.oliveconnect.model.Tournee;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.ReservationRepository;
import com.oliveconnect.repository.TourneeRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.TourneeView;
import com.oliveconnect.view.TourneeViewList;
import com.oliveconnect.xml.XmlMapper;
import com.oliveconnect.xml.XmlStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TourneeService {

    private static final Logger log = LoggerFactory.getLogger(TourneeService.class);

    private static final String OBJET = "TOURNEE";
    private static final Set<String> STATUTS = Set.of("PLANIFIEE", "EN_COURS", "TERMINEE", "CLOTUREE", "ANNULEE");
    private static final int HORIZON_SUGGESTION_JOURS = 7;
    private static final int HORIZON_PRESSOIR_JOURS = 30;
    private static final int NB_DATES_PRESSOIR = 3;
    private static final DateTimeFormatter FR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    /** Serialises creation and cancellation so two tournées cannot book the same resource. */
    private final Object lock = new Object();

    private final TourneeRepository tourneeRepository;
    private final ReservationRepository reservationRepository;
    private final RecolteRepository recolteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;
    private final PressoirRepository pressoirRepository;
    private final PlanificationService planificationService;
    private final DisponibiliteService disponibiliteService;
    private final HistoriqueService historiqueService;
    private final NotificationService notificationService;
    private final XmlStore store;
    private final XmlMapper xmlMapper;

    public TourneeService(TourneeRepository tourneeRepository,
                          ReservationRepository reservationRepository,
                          RecolteRepository recolteRepository,
                          VergerRepository vergerRepository,
                          UtilisateurRepository utilisateurRepository,
                          OuvrierRepository ouvrierRepository,
                          TracteurRepository tracteurRepository,
                          BenneRepository benneRepository,
                          PressoirRepository pressoirRepository,
                          PlanificationService planificationService,
                          DisponibiliteService disponibiliteService,
                          HistoriqueService historiqueService,
                          NotificationService notificationService,
                          XmlStore store,
                          XmlMapper xmlMapper) {
        this.tourneeRepository = tourneeRepository;
        this.reservationRepository = reservationRepository;
        this.recolteRepository = recolteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
        this.pressoirRepository = pressoirRepository;
        this.planificationService = planificationService;
        this.disponibiliteService = disponibiliteService;
        this.historiqueService = historiqueService;
        this.notificationService = notificationService;
        this.store = store;
        this.xmlMapper = xmlMapper;
    }

    // ── Creation ─────────────────────────────────────────────────────────────

    public TourneeView creer(Tournee req) {
        AuthContext.CurrentUser me = AuthContext.current();
        Tournee t;
        List<Recolte> recoltes;
        synchronized (lock) {
            // 1. date >= today
            DisponibiliteService.checkDate(req.getDate());
            if (Dates.parseDate(req.getDate()).isBefore(LocalDate.now())) {
                throw invalid("La date de la tournée ne peut pas être dans le passé",
                        "date : doit être aujourd'hui ou ultérieure");
            }

            // 2. every récolte VALIDEE
            List<Tournee.Etape> sent = new ArrayList<>(req.getEtapes());
            if (sent.isEmpty()) {
                throw invalid("Sélectionnez au moins une demande de récolte", "etapes : au moins une étape");
            }
            sent.sort(Comparator.comparingInt(Tournee.Etape::getOrdre)); // stable: document order when absent
            List<String> recolteIds = sent.stream().map(Tournee.Etape::getRecolteId).collect(Collectors.toList());
            if (new LinkedHashSet<>(recolteIds).size() != recolteIds.size()) {
                throw invalid("Une récolte apparaît plusieurs fois", "etapes : récolte en double");
            }
            recoltes = planificationService.loadValidated(recolteIds);

            if (req.getPressoirId() == null || req.getPressoirId().isBlank()) {
                throw invalid("Le pressoir est obligatoire", "pressoirId : obligatoire");
            }

            // 3. minimum resources (chef, ouvrier, tracteur, benne)
            String chefId = blankToNull(req.getChefEquipeId());
            List<String> ouvrierIds = distinct(req.getOuvrierIds());
            List<String> tracteurIds = distinct(req.getTracteurIds());
            List<String> benneIds = distinct(req.getBenneIds());
            String creneau = req.getCreneau();
            String date = req.getDate();

            Utilisateur chef = chefId == null ? null : utilisateurRepository.findById(chefId).orElse(null);
            Map<String, OuvrierSaisonnier> ouvriers = lookup(ouvrierIds, ouvrierRepository.findAll(),
                    OuvrierSaisonnier::getId);
            Map<String, Tracteur> tracteurs = lookup(tracteurIds, tracteurRepository.findAll(), Tracteur::getId);
            Map<String, Benne> bennes = lookup(benneIds, benneRepository.findAll(), Benne::getId);

            List<String> manques = new ArrayList<>();
            if (chefId == null) {
                manques.add("Chef d'équipe : au moins 1 requis");
            } else if (chef == null || !"CHEF_EQUIPE".equals(chef.getRole()) || !"ACTIF".equals(chef.getStatut())) {
                manques.add("Chef d'équipe : utilisateur invalide ou inactif");
            }
            if (ouvrierIds.isEmpty()) manques.add("Ouvriers : au moins 1 requis");
            if (tracteurIds.isEmpty()) manques.add("Tracteurs : au moins 1 requis");
            if (benneIds.isEmpty()) manques.add("Bennes : au moins 1 requise");
            for (String id : ouvrierIds) {
                OuvrierSaisonnier o = ouvriers.get(id);
                if (o == null || !o.isDisponible()) {
                    manques.add("Ouvrier " + (o == null ? id : o.getNom()) + " : indisponible");
                }
            }
            for (String id : tracteurIds) {
                Tracteur x = tracteurs.get(id);
                if (x == null || !x.isDisponible() || !"BON".equals(x.getEtat())) {
                    manques.add("Tracteur " + (x == null ? id : x.getImmatriculation()) + " : indisponible");
                }
            }
            for (String id : benneIds) {
                Benne b = bennes.get(id);
                if (b == null || !b.isDisponible() || !"BON".equals(b.getEtat())) {
                    manques.add("Benne " + (b == null ? id : b.getCode()) + " : indisponible");
                }
            }
            if (!manques.isEmpty()) {
                Optional<String> next = nextDateWithResources(date, creneau);
                manques.add(next.map(d -> "Date suggérée : " + d).orElse("aucune date proche"));
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "RESSOURCES_INSUFFISANTES",
                        "Ressources insuffisantes pour cette tournée", manques);
            }

            // 4. calendar conflicts
            Set<String> reserved = disponibiliteService.reservedIds(date, creneau);
            List<String> conflits = new ArrayList<>();
            if (reserved.contains(chefId)) conflits.add("Chef d'équipe " + nomComplet(chef) + " : déjà réservé");
            ouvrierIds.stream().filter(reserved::contains)
                    .forEach(id -> conflits.add("Ouvrier " + ouvriers.get(id).getNom() + " : déjà réservé"));
            tracteurIds.stream().filter(reserved::contains)
                    .forEach(id -> conflits.add("Tracteur " + tracteurs.get(id).getImmatriculation() + " : déjà réservé"));
            benneIds.stream().filter(reserved::contains)
                    .forEach(id -> conflits.add("Benne " + bennes.get(id).getCode() + " : déjà réservée"));
            if (!conflits.isEmpty()) {
                List<String> chosen = new ArrayList<>();
                chosen.add(chefId);
                chosen.addAll(ouvrierIds);
                chosen.addAll(tracteurIds);
                chosen.addAll(benneIds);
                conflits.add(firstFreeDate(chosen, date, creneau).map(d -> "Date suggérée : " + d)
                        .orElse("aucune date proche"));
                throw new ApiException(HttpStatus.CONFLICT, "CONFLIT_CALENDRIER",
                        "Conflit de calendrier : " + conflicting(conflits), conflits);
            }

            // 5. volume vs bennes
            double volume = recoltes.stream().mapToDouble(Recolte::getQuantiteEstimeeKg).sum();
            double capaciteBennes = bennes.values().stream().mapToInt(Benne::getCapaciteKg).sum();
            if (volume > capaciteBennes) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VOLUME_INCOMPATIBLE",
                        "Le volume estimé dépasse la capacité des bennes choisies",
                        List.of("Volume estimé : " + kg(volume) + " kg",
                                "Capacité des bennes : " + kg(capaciteBennes) + " kg"));
            }

            // 6. pressoir capacity
            Pressoir pressoir = pressoirRepository.findById(req.getPressoirId())
                    .orElseThrow(() -> invalid("Pressoir introuvable", "pressoirId : " + req.getPressoirId()));
            double restant = disponibiliteService.capaciteRestanteKg(pressoir.getId(), date);
            if (volume > restant) {
                throw new ApiException(HttpStatus.CONFLICT, "PRESSOIR_SATURE",
                        "Le pressoir " + pressoir.getNom() + " n'a pas assez de capacité ce jour-là",
                        pressoirSuggestions(pressoir, date, volume, restant));
            }

            // 7. persist everything in one atomic batch
            t = new Tournee();
            t.setId(Ids.newId());
            t.setDate(date);
            t.setCreneau(creneau);
            t.setStatut("PLANIFIEE");
            t.setChefEquipeId(chefId);
            t.setPressoirId(pressoir.getId());
            t.setOuvrierIds(ouvrierIds);
            t.setTracteurIds(tracteurIds);
            t.setBenneIds(benneIds);
            Map<String, Recolte> byId = recoltes.stream().collect(Collectors.toMap(Recolte::getId, r -> r));
            int ordre = 1;
            for (String rid : recolteIds) {
                Recolte r = byId.get(rid);
                Tournee.Etape e = new Tournee.Etape();
                e.setOrdre(ordre++);
                e.setVergerId(r.getVergerId());
                e.setRecolteId(rid);
                e.setStatut("A_RECOLTER");
                e.setQuantiteKg(0);
                t.getEtapes().add(e);
            }
            t.setVolumeEstimeKg(volume);
            t.setQuantiteRecolteeKg(0);
            t.setAvancementPct(0);
            t.setRemarque(blankToNull(req.getRemarque()));
            t.setDateCreation(Dates.nowIso());
            t.setCreeParId(me.getId());

            final Tournee created = t;
            store.atomically(batch -> {
                batch.save(created);
                batch.save(new Reservation("CHEF", chefId, created.getId(), date, creneau));
                ouvrierIds.forEach(id -> batch.save(new Reservation("OUVRIER", id, created.getId(), date, creneau)));
                tracteurIds.forEach(id -> batch.save(new Reservation("TRACTEUR", id, created.getId(), date, creneau)));
                benneIds.forEach(id -> batch.save(new Reservation("BENNE", id, created.getId(), date, creneau)));
                for (Recolte r : recoltes) {
                    r.setStatut("PLANIFIEE");
                    r.setTourneeId(created.getId());
                    batch.save(r);
                }
            });
        }

        // After the atomic write: history, archive, notifications
        historiqueService.record(OBJET, t.getId(), "PLANIFIEE", null);
        for (Recolte r : recoltes) {
            historiqueService.record("RECOLTE", r.getId(), "PLANIFIEE", "Tournée du " + frDate(t.getDate()));
        }
        store.putDocument("exports/tournees/" + t.getId() + ".xml", xmlMapper.toXml(t), "tournee.xsd");

        String quand = frDate(t.getDate()) + " (" + creneauLibelle(t.getCreneau()) + ")";
        Set<String> farmers = recoltes.stream().map(Recolte::getAgriculteurId)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        for (String farmerId : farmers) {
            notificationService.notifyUser(farmerId, "Votre récolte est planifiée le " + quand + ".", "NORMALE");
        }
        notificationService.notifyUser(t.getChefEquipeId(),
                "Une tournée de collecte vous est affectée le " + quand + " : " + recoltes.size()
                        + " verger(s), " + kg(t.getVolumeEstimeKg()) + " kg estimés.", "NORMALE");
        return toView(t, new Names());
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public TourneeViewList list(String statut, String date) {
        if (statut != null && !statut.isBlank() && !STATUTS.contains(statut)) {
            throw invalid("Filtre de statut invalide", "statut : " + statut);
        }
        if (date != null && !date.isBlank()) DisponibiliteService.checkDate(date);
        Names names = new Names();
        List<TourneeView> views = tourneeRepository.findAll().stream()
                .filter(t -> statut == null || statut.isBlank() || statut.equals(t.getStatut()))
                .filter(t -> date == null || date.isBlank() || date.equals(t.getDate()))
                .sorted(Comparator.comparing(Tournee::getDate, Comparator.nullsLast(Comparator.<String>reverseOrder()))
                        .thenComparing(Tournee::getDateCreation, Comparator.nullsLast(Comparator.<String>reverseOrder())))
                .map(t -> toView(t, names))
                .collect(Collectors.toList());
        return new TourneeViewList(views);
    }

    public TourneeView get(String id) {
        Tournee t = find(id);
        AuthContext.CurrentUser me = AuthContext.current();
        if (me.getRole() == Role.CHEF_EQUIPE && !me.getId().equals(t.getChefEquipeId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Acces refuse");
        }
        return toView(t, new Names());
    }

    // ── Cancellation ─────────────────────────────────────────────────────────

    public TourneeView annuler(String id) {
        Tournee t;
        List<Recolte> recoltes = new ArrayList<>();
        synchronized (lock) {
            t = find(id);
            if (!"PLANIFIEE".equals(t.getStatut())) {
                throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                        "Seule une tournée planifiée peut être annulée", List.of("statut : " + t.getStatut()));
            }
            for (Tournee.Etape e : t.getEtapes()) {
                recolteRepository.findById(e.getRecolteId())
                        .filter(r -> id.equals(r.getTourneeId()))
                        .ifPresent(recoltes::add);
            }
            List<Reservation> reservations = reservationRepository.findByTourneeId(id);
            t.setStatut("ANNULEE");
            final Tournee cancelled = t;
            store.atomically(batch -> {
                batch.save(cancelled);
                reservations.forEach(r -> batch.delete(Reservation.class, r.getId()));
                for (Recolte r : recoltes) {
                    r.setStatut("VALIDEE");
                    r.setTourneeId(null);
                    batch.save(r);
                }
            });
        }

        historiqueService.record(OBJET, t.getId(), "ANNULEE", null);
        for (Recolte r : recoltes) {
            historiqueService.record("RECOLTE", r.getId(), "VALIDEE", "Tournée du " + frDate(t.getDate()) + " annulée");
        }
        String quand = frDate(t.getDate()) + " (" + creneauLibelle(t.getCreneau()) + ")";
        recoltes.stream().map(Recolte::getAgriculteurId).distinct().forEach(farmerId ->
                notificationService.notifyUser(farmerId, "La tournée du " + quand
                        + " est annulée : votre récolte redevient validée et sera replanifiée.", "NORMALE"));
        notificationService.notifyUser(t.getChefEquipeId(),
                "La tournée du " + quand + " qui vous était affectée est annulée.", "NORMALE");
        return toView(t, new Names());
    }

    // ── Suppression ──────────────────────────────────────────────────────────

    /**
     * Hard-delete a tournée. Only ANNULEE tournées can be deleted: they already
     * have no active reservations and all récoltes have been released by annuler().
     */
    public void supprimer(String id) {
        synchronized (lock) {
            Tournee t = find(id);
            if (!"ANNULEE".equals(t.getStatut())) {
                throw new ApiException(HttpStatus.CONFLICT, "INVALID_OPERATION",
                        "Seule une tournée annulée peut être supprimée",
                        List.of("statut : " + t.getStatut()));
            }
            store.atomically(batch -> batch.delete(Tournee.class, t.getId()));
        }
        historiqueService.record(OBJET, id, "SUPPRIMEE", null);
    }

    // ── Chef d'équipe: list own tournées ─────────────────────────────────────

    public TourneeViewList listForChef() {
        AuthContext.CurrentUser me = AuthContext.current();
        Names names = new Names();
        List<TourneeView> views = tourneeRepository.findAll().stream()
                .filter(t -> me.getId().equals(t.getChefEquipeId()))
                .sorted(Comparator.comparing(Tournee::getDate, Comparator.nullsLast(Comparator.<String>reverseOrder()))
                        .thenComparing(Tournee::getDateCreation,
                                Comparator.nullsLast(Comparator.<String>reverseOrder())))
                .map(t -> toView(t, names))
                .collect(Collectors.toList());
        return new TourneeViewList(views);
    }

    // ── Chef d'équipe: update progress ───────────────────────────────────────

    public TourneeView mettreAJourProgress(String id, ProgressRequest req) {
        AuthContext.CurrentUser me = AuthContext.current();

        // Validate request values
        if (req.getAvancementPct() < 0 || req.getAvancementPct() > 100) {
            throw invalid("avancementPct doit être entre 0 et 100", "avancementPct : " + req.getAvancementPct());
        }
        if (req.getQuantiteRecolteeKg() < 0) {
            throw invalid("quantiteRecolteeKg doit être >= 0", "quantiteRecolteeKg : " + req.getQuantiteRecolteeKg());
        }

        Tournee t;
        List<Verger> vergersToUpdate = new ArrayList<>();

        synchronized (lock) {
            t = find(id);

            // Only the assigned chef can update
            if (!me.getId().equals(t.getChefEquipeId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Accès refusé");
            }

            // Only active tournées can be updated
            if ("ANNULEE".equals(t.getStatut()) || "CLOTUREE".equals(t.getStatut())) {
                throw new ApiException(HttpStatus.CONFLICT, "INVALID_TRANSITION",
                        "Impossible de mettre à jour une tournée " + t.getStatut().toLowerCase(),
                        List.of("statut : " + t.getStatut()));
            }

            // Build a map of etape updates keyed by ordre
            Map<Integer, ProgressRequest.EtapeUpdate> updates = new LinkedHashMap<>();
            if (req.getEtapes() != null) {
                for (ProgressRequest.EtapeUpdate eu : req.getEtapes()) {
                    if (eu.getQuantiteKg() < 0) {
                        throw invalid("quantiteKg doit être >= 0 (étape " + eu.getOrdre() + ")",
                                "etape[" + eu.getOrdre() + "].quantiteKg : " + eu.getQuantiteKg());
                    }
                    updates.put(eu.getOrdre(), eu);
                }
            }

            // Apply etape updates and derive verger statut changes
            for (Tournee.Etape e : t.getEtapes()) {
                ProgressRequest.EtapeUpdate eu = updates.get(e.getOrdre());
                if (eu != null) {
                    e.setStatut(eu.getStatut());
                    e.setQuantiteKg(eu.getQuantiteKg());

                    // Mirror etape statut onto verger statut
                    vergerRepository.findById(e.getVergerId()).ifPresent(v -> {
                        String newVergerStatut = switch (eu.getStatut()) {
                            case "EN_COURS" -> "EN_COURS";
                            case "RECOLTE"  -> "RECOLTE";
                            default         -> v.getStatut(); // A_RECOLTER or unchanged
                        };
                        if (!newVergerStatut.equals(v.getStatut())) {
                            v.setStatut(newVergerStatut);
                            vergersToUpdate.add(v);
                        }
                    });
                }
            }

            // Apply tournée-level fields
            t.setAvancementPct(req.getAvancementPct());
            t.setQuantiteRecolteeKg(req.getQuantiteRecolteeKg());
            if (req.getRemarque() != null) {
                t.setRemarque(blankToNull(req.getRemarque()));
            }

            // Auto-transition tournée statut
            String newStatut;
            if (req.getAvancementPct() == 100) {
                newStatut = "TERMINEE";
            } else if (req.getAvancementPct() > 0) {
                newStatut = "EN_COURS";
            } else {
                newStatut = t.getStatut().equals("PLANIFIEE") ? "PLANIFIEE" : t.getStatut();
            }
            String previousStatut = t.getStatut();
            t.setStatut(newStatut);

            final Tournee updated = t;
            final List<Verger> vergersCopy = new ArrayList<>(vergersToUpdate);
            store.atomically(batch -> {
                batch.save(updated);
                vergersCopy.forEach(batch::save);
            });

            // Record history only if statut changed
            if (!newStatut.equals(previousStatut)) {
                historiqueService.record(OBJET, t.getId(), newStatut,
                        "Avancement : " + req.getAvancementPct() + "%, Quantité : " + kg(req.getQuantiteRecolteeKg()) + " kg");
            }
        }

        // Notifications after lock release
        if ("TERMINEE".equals(t.getStatut())) {
            String quand = frDate(t.getDate()) + " (" + creneauLibelle(t.getCreneau()) + ")";
            notificationService.notifyUser(t.getChefEquipeId(),
                    "La tournée du " + quand + " est marquée comme terminée.", "NORMALE");
            // Notify farmers whose etapes are now RECOLTE
            for (Tournee.Etape e : t.getEtapes()) {
                if ("RECOLTE".equals(e.getStatut())) {
                    recolteRepository.findById(e.getRecolteId()).ifPresent(r -> {
                        notificationService.notifyUser(r.getAgriculteurId(),
                                "Votre récolte a été collectée le " + frDate(t.getDate()) + " : "
                                        + kg(e.getQuantiteKg()) + " kg.", "NORMALE");
                        r.setStatut("RECOLTEE");
                        recolteRepository.save(r);
                        historiqueService.record("RECOLTE", r.getId(), "RECOLTEE",
                                "Collecte du " + frDate(t.getDate()) + " — " + kg(e.getQuantiteKg()) + " kg");
                    });
                }
            }
        }

        store.putDocument("exports/tournees/" + t.getId() + ".xml", xmlMapper.toXml(t), "tournee.xsd");
        return toView(t, new Names());
    }

    // ── Suggestions ──────────────────────────────────────────────────────────

    private Optional<String> nextDateWithResources(String date, String creneau) {
        LocalDate start = Dates.parseDate(date);
        for (int i = 1; i <= HORIZON_SUGGESTION_JOURS; i++) {
            String d = start.plusDays(i).toString();
            if (disponibiliteService.hasMinimumResources(d, creneau)) return Optional.of(d);
        }
        return Optional.empty();
    }

    /** First day within a week where none of the chosen resources is reserved. */
    private Optional<String> firstFreeDate(List<String> chosenIds, String date, String creneau) {
        LocalDate start = Dates.parseDate(date);
        for (int i = 1; i <= HORIZON_SUGGESTION_JOURS; i++) {
            String d = start.plusDays(i).toString();
            Set<String> reserved = disponibiliteService.reservedIds(d, creneau);
            if (chosenIds.stream().noneMatch(reserved::contains)) return Optional.of(d);
        }
        return Optional.empty();
    }

    /** Alternative pressoirs (same day) and the next dates with enough capacity for this pressoir. */
    private List<String> pressoirSuggestions(Pressoir pressoir, String date, double volume, double restant) {
        List<String> details = new ArrayList<>();
        details.add("Volume estimé : " + kg(volume) + " kg, capacité restante : " + kg(Math.max(0, restant)) + " kg");
        for (Pressoir p : pressoirRepository.findAll()) {
            if (p.getId().equals(pressoir.getId())) continue;
            double r = disponibiliteService.capaciteRestanteKg(p.getId(), date);
            if (r >= volume) {
                details.add("Pressoir alternatif : " + p.getNom() + " [id=" + p.getId() + "] (" + kg(r) + " kg restants)");
            }
        }
        LocalDate start = Dates.parseDate(date);
        int found = 0;
        for (int i = 1; i <= HORIZON_PRESSOIR_JOURS && found < NB_DATES_PRESSOIR; i++) {
            String d = start.plusDays(i).toString();
            if (disponibiliteService.capaciteRestanteKg(pressoir.getId(), d) >= volume) {
                details.add("Date suggérée : " + d);
                found++;
            }
        }
        if (found == 0) details.add("aucune date proche");
        return details;
    }

    // ── Internals ────────────────────────────────────────────────────────────

    private Tournee find(String id) {
        return tourneeRepository.findById(id).orElseThrow(() ->
                new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Tournée introuvable"));
    }

    private static <T> Map<String, T> lookup(List<String> ids, List<T> all, Function<T, String> idOf) {
        Map<String, T> byId = all.stream().collect(Collectors.toMap(idOf, x -> x, (a, b) -> a));
        Map<String, T> out = new LinkedHashMap<>();
        for (String id : ids) if (byId.containsKey(id)) out.put(id, byId.get(id));
        return out;
    }

    private static List<String> distinct(List<String> ids) {
        if (ids == null) return new ArrayList<>();
        return ids.stream().filter(s -> s != null && !s.isBlank()).distinct().collect(Collectors.toList());
    }

    private static String conflicting(List<String> details) {
        return details.stream().filter(d -> d.contains("déjà réservé"))
                .map(d -> d.substring(0, d.indexOf(" : "))).collect(Collectors.joining(", "));
    }

    private static String nomComplet(Utilisateur u) {
        return u.getPrenom() + " " + u.getNom();
    }

    private static String frDate(String iso) {
        return Dates.parseDate(iso).format(FR);
    }

    private static String creneauLibelle(String creneau) {
        return switch (creneau == null ? "" : creneau) {
            case "MATIN" -> "matin";
            case "APRES_MIDI" -> "après-midi";
            case "JOURNEE" -> "journée";
            default -> "";
        };
    }

    private static String kg(double v) {
        return v == Math.rint(v) ? String.valueOf((long) v) : String.valueOf(v);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static ApiException invalid(String message, String detail) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, List.of(detail));
    }

    private TourneeView toView(Tournee t, Names n) {
        TourneeView v = new TourneeView();
        v.setId(t.getId());
        v.setDate(t.getDate());
        v.setCreneau(t.getCreneau());
        v.setStatut(t.getStatut());
        v.setChefEquipeId(t.getChefEquipeId());
        Utilisateur chef = n.user(t.getChefEquipeId());
        v.setChefEquipeNom(chef == null ? null : nomComplet(chef));
        v.setPressoirId(t.getPressoirId());
        Pressoir p = n.pressoir(t.getPressoirId());
        v.setPressoirNom(p == null ? null : p.getNom());
        for (String id : t.getOuvrierIds()) {
            OuvrierSaisonnier o = n.ouvrier(id);
            v.getOuvriers().add(new TourneeView.Ref(id, o == null ? id : o.getNom()));
        }
        for (String id : t.getTracteurIds()) {
            Tracteur x = n.tracteur(id);
            v.getTracteurs().add(new TourneeView.Ref(id, x == null ? id : x.getImmatriculation()));
        }
        for (String id : t.getBenneIds()) {
            Benne b = n.benne(id);
            v.getBennes().add(new TourneeView.Ref(id, b == null ? id : b.getCode() + " (" + b.getCapaciteKg() + " kg)"));
        }
        for (Tournee.Etape e : t.getEtapes()) {
            TourneeView.EtapeView ev = new TourneeView.EtapeView();
            ev.setOrdre(e.getOrdre());
            ev.setVergerId(e.getVergerId());
            Verger verger = n.verger(e.getVergerId());
            ev.setVergerNom(verger == null ? null : verger.getNom());
            ev.setRecolteId(e.getRecolteId());
            Recolte r = n.recolte(e.getRecolteId());
            if (r != null) {
                ev.setQuantiteEstimeeKg(r.getQuantiteEstimeeKg());
                Utilisateur farmer = n.user(r.getAgriculteurId());
                ev.setAgriculteurNom(farmer == null ? null : nomComplet(farmer));
            }
            ev.setStatut(e.getStatut());
            ev.setQuantiteKg(e.getQuantiteKg());
            v.getEtapes().add(ev);
        }
        v.setNbVergers(t.getEtapes().size());
        v.setVolumeEstimeKg(t.getVolumeEstimeKg());
        v.setQuantiteRecolteeKg(t.getQuantiteRecolteeKg());
        v.setAvancementPct(t.getAvancementPct());
        v.setRemarque(t.getRemarque());
        v.setDateCreation(t.getDateCreation());
        v.setCreeParId(t.getCreeParId());
        return v;
    }

    /** Lazily cached lookups so a list is not N repository scans per name. */
    private class Names {
        private Map<String, Utilisateur> users;
        private Map<String, Pressoir> pressoirs;
        private Map<String, OuvrierSaisonnier> ouvriers;
        private Map<String, Tracteur> tracteurs;
        private Map<String, Benne> bennes;
        private Map<String, Verger> vergers;
        private Map<String, Recolte> recoltes;

        Utilisateur user(String id) {
            if (users == null) users = index(utilisateurRepository.findAll(), Utilisateur::getId);
            return users.get(id);
        }

        Pressoir pressoir(String id) {
            if (pressoirs == null) pressoirs = index(pressoirRepository.findAll(), Pressoir::getId);
            return pressoirs.get(id);
        }

        OuvrierSaisonnier ouvrier(String id) {
            if (ouvriers == null) ouvriers = index(ouvrierRepository.findAll(), OuvrierSaisonnier::getId);
            return ouvriers.get(id);
        }

        Tracteur tracteur(String id) {
            if (tracteurs == null) tracteurs = index(tracteurRepository.findAll(), Tracteur::getId);
            return tracteurs.get(id);
        }

        Benne benne(String id) {
            if (bennes == null) bennes = index(benneRepository.findAll(), Benne::getId);
            return bennes.get(id);
        }

        Verger verger(String id) {
            if (vergers == null) vergers = index(vergerRepository.findAll(), Verger::getId);
            return vergers.get(id);
        }

        Recolte recolte(String id) {
            if (recoltes == null) recoltes = index(recolteRepository.findAll(), Recolte::getId);
            return recoltes.get(id);
        }

        private <T> Map<String, T> index(List<T> all, Function<T, String> idOf) {
            return all.stream().collect(Collectors.toMap(idOf, x -> x, (a, b) -> a));
        }
    }
}
