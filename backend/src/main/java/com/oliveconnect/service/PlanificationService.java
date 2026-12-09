package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.model.MeteoReleve;
import com.oliveconnect.model.Parametres;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.MeteoReleveRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.PropositionView;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Proposes the order of passage of a set of récoltes. */
@Service
public class PlanificationService {

    /** Look-ahead used for rain warnings when no date is given. */
    private static final int HORIZON_METEO_JOURS = 7;
    private static final List<String> MATURITE_ORDER = List.of("OPTIMALE", "AVANCEE", "EN_MATURATION", "VERTE");

    private final RecolteRepository recolteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final MeteoReleveRepository meteoReleveRepository;
    private final ParametreService parametreService;

    public PlanificationService(RecolteRepository recolteRepository,
                                VergerRepository vergerRepository,
                                UtilisateurRepository utilisateurRepository,
                                MeteoReleveRepository meteoReleveRepository,
                                ParametreService parametreService) {
        this.recolteRepository = recolteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.meteoReleveRepository = meteoReleveRepository;
        this.parametreService = parametreService;
    }

    /**
     * Order: every URGENTE récolte first, then by verger maturity (OPTIMALE &gt; AVANCEE &gt; EN_MATURATION
     * &gt; VERTE). Inside a group: nearest neighbour (haversine) starting at the coopérative.
     *
     * @param date optional ISO date: rain warning for that day; without it, the next 7 days are checked
     */
    public PropositionView proposer(List<String> recolteIds, String date) {
        if (recolteIds == null || recolteIds.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Sélectionnez au moins une demande", List.of("recolteIds : au moins une récolte"));
        }
        if (date != null && !date.isBlank()) DisponibiliteService.checkDate(date);

        List<Recolte> recoltes = loadValidated(recolteIds);
        Map<String, Verger> vergers = vergerRepository.findAll().stream()
                .collect(Collectors.toMap(Verger::getId, v -> v, (a, b) -> a));
        Map<String, String> agriculteurs = utilisateurRepository.findAll().stream()
                .collect(Collectors.toMap(Utilisateur::getId, u -> u.getPrenom() + " " + u.getNom(), (a, b) -> a));
        Parametres coop = parametreService.get();

        // groups: 0 = urgent, 1.. = maturity rank
        Map<Integer, List<Recolte>> groups = new LinkedHashMap<>();
        for (Recolte r : recoltes) groups.computeIfAbsent(groupOf(r, vergers), k -> new ArrayList<>()).add(r);

        List<Recolte> ordered = new ArrayList<>();
        for (int g : groups.keySet().stream().sorted().toList()) {
            ordered.addAll(nearestNeighbour(groups.get(g), vergers, coop.getCoopLatitude(), coop.getCoopLongitude()));
        }

        PropositionView view = new PropositionView();
        int ordre = 1;
        double total = 0;
        for (Recolte r : ordered) {
            Verger v = vergers.get(r.getVergerId());
            PropositionView.Item item = new PropositionView.Item();
            item.setOrdre(ordre++);
            item.setRecolteId(r.getId());
            item.setVergerId(r.getVergerId());
            item.setVergerNom(v == null ? null : v.getNom());
            item.setAgriculteurNom(agriculteurs.get(r.getAgriculteurId()));
            item.setUrgence("URGENTE".equals(r.getType()));
            item.setMaturite(v == null ? null : v.getMaturite());
            item.setDistanceKm(v == null ? 0 : round1(haversineKm(coop.getCoopLatitude(), coop.getCoopLongitude(),
                    v.getLatitude(), v.getLongitude())));
            item.setQuantiteEstimeeKg(r.getQuantiteEstimeeKg());
            total += r.getQuantiteEstimeeKg();
            view.getItems().add(item);
            view.getRecolteIds().add(r.getId());
        }
        view.setVolumeTotalKg(total);
        view.getAvertissements().addAll(avertissements(date));
        return view;
    }

    /** Loads the récoltes (duplicates ignored); every one must exist and be VALIDEE, else 422. */
    List<Recolte> loadValidated(List<String> recolteIds) {
        List<Recolte> result = new ArrayList<>();
        for (String id : new LinkedHashSet<>(recolteIds)) {
            Recolte r = id == null ? null : recolteRepository.findById(id).orElse(null);
            if (r == null) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "RECOLTE_NON_VALIDEE",
                        "Récolte introuvable", List.of("recolteId : " + id));
            }
            if (!"VALIDEE".equals(r.getStatut())) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "RECOLTE_NON_VALIDEE",
                        "Seules les récoltes validées peuvent être planifiées",
                        List.of("recolteId : " + id + " (statut " + r.getStatut() + ")"));
            }
            result.add(r);
        }
        return result;
    }

    private List<String> avertissements(String date) {
        List<String> out = new ArrayList<>();
        LocalDate from;
        LocalDate to;
        if (date != null && !date.isBlank()) {
            from = to = Dates.parseDate(date);
        } else {
            from = LocalDate.now();
            to = from.plusDays(HORIZON_METEO_JOURS);
        }
        meteoReleveRepository.findAll().stream()
                .filter(m -> "PLUIE".equals(m.getRisque()) && m.getDate() != null)
                .map(MeteoReleve::getDate)
                .distinct()
                .sorted()
                .filter(d -> {
                    LocalDate day = Dates.parseDate(d);
                    return !day.isBefore(from) && !day.isAfter(to);
                })
                .forEach(d -> out.add("Pluie annoncée le " + d));
        return out;
    }

    private static int groupOf(Recolte r, Map<String, Verger> vergers) {
        if ("URGENTE".equals(r.getType())) return 0;
        Verger v = vergers.get(r.getVergerId());
        int idx = v == null ? -1 : MATURITE_ORDER.indexOf(v.getMaturite());
        return 1 + (idx < 0 ? MATURITE_ORDER.size() : idx);
    }

    private static List<Recolte> nearestNeighbour(List<Recolte> group, Map<String, Verger> vergers,
                                                  double startLat, double startLon) {
        List<Recolte> remaining = new ArrayList<>(group);
        List<Recolte> out = new ArrayList<>();
        double lat = startLat;
        double lon = startLon;
        while (!remaining.isEmpty()) {
            final double fromLat = lat;
            final double fromLon = lon;
            Recolte next = remaining.stream()
                    .min(Comparator.comparingDouble(r -> distance(fromLat, fromLon, vergers.get(r.getVergerId()))))
                    .orElseThrow();
            remaining.remove(next);
            out.add(next);
            Verger v = vergers.get(next.getVergerId());
            if (v != null) {
                lat = v.getLatitude();
                lon = v.getLongitude();
            }
        }
        return out;
    }

    private static double distance(double lat, double lon, Verger v) {
        return v == null ? Double.MAX_VALUE : haversineKm(lat, lon, v.getLatitude(), v.getLongitude());
    }

    static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0088;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 2 * r * Math.asin(Math.min(1, Math.sqrt(a)));
    }

    private static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
