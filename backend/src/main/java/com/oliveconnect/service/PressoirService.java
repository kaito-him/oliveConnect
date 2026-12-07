package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.view.PressoirView;
import com.oliveconnect.view.PressoirViewList;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PressoirService {

    /** An override can be set from today up to this many days ahead. */
    static final int HORIZON_JOURS = 120;
    private static final int JOURS_AFFICHES = 14;

    /** Serialises writes so read-modify-write cycles on the overrides cannot interleave. */
    private final Object lock = new Object();

    private final PressoirRepository pressoirRepository;

    public PressoirService(PressoirRepository pressoirRepository) {
        this.pressoirRepository = pressoirRepository;
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public PressoirViewList list() {
        List<PressoirView> views = pressoirRepository.findAll().stream()
                .sorted(Comparator.comparing(Pressoir::getNom, String.CASE_INSENSITIVE_ORDER))
                .map(this::toView)
                .collect(Collectors.toList());
        return new PressoirViewList(views);
    }

    public PressoirView get(String id) {
        return toView(find(id));
    }

    /**
     * Effective capacity (kg) of a pressoir on a day: the override of that day if any,
     * otherwise the default daily capacity.
     *
     * @param date ISO date (yyyy-MM-dd)
     */
    public int capaciteLe(String pressoirId, String date) {
        return effective(find(pressoirId), date);
    }

    // ── Create / update ──────────────────────────────────────────────────────

    public PressoirView create(Pressoir req) {
        validate(req);
        synchronized (lock) {
            checkUnique(req.getNom(), null);
            Pressoir p = new Pressoir();
            apply(p, req);
            return toView(pressoirRepository.save(p));
        }
    }

    public PressoirView update(String id, Pressoir req) {
        validate(req);
        synchronized (lock) {
            Pressoir p = find(id);
            checkUnique(req.getNom(), p.getId());
            apply(p, req); // the overrides are never taken from the client
            return toView(pressoirRepository.save(p));
        }
    }

    // ── Per-day overrides ────────────────────────────────────────────────────

    /** Sets or replaces the override of {@code date} (today … today + 120 days). */
    public PressoirView setCapacite(String id, String date, int kg) {
        LocalDate day = parseDay(date);
        LocalDate today = Dates.parseDate(Dates.todayIso());
        if (day.isBefore(today)) {
            throw invalid("La date ne peut pas être dans le passé", "date : doit être aujourd'hui ou ultérieure");
        }
        if (day.isAfter(today.plusDays(HORIZON_JOURS))) {
            throw invalid("La date est trop lointaine (maximum " + HORIZON_JOURS + " jours)",
                    "date : au plus " + HORIZON_JOURS + " jours à partir d'aujourd'hui");
        }
        if (kg < 0) {
            throw invalid("La capacité ne peut pas être négative", "kg : doit être supérieur ou égal à 0");
        }
        synchronized (lock) {
            Pressoir p = find(id);
            String key = day.toString();
            List<Pressoir.Capacite> capacites = new ArrayList<>(p.getCapacites());
            Optional<Pressoir.Capacite> existing = capacites.stream()
                    .filter(c -> key.equals(c.getDate())).findFirst();
            if (existing.isPresent()) {
                existing.get().setKg(kg);
            } else {
                capacites.add(new Pressoir.Capacite(key, kg));
            }
            capacites.sort(Comparator.comparing(Pressoir.Capacite::getDate));
            p.setCapacites(capacites);
            return toView(pressoirRepository.save(p));
        }
    }

    /** Removes the override of {@code date}; the default capacity applies again. */
    public PressoirView removeCapacite(String id, String date) {
        String key = parseDay(date).toString();
        synchronized (lock) {
            Pressoir p = find(id);
            List<Pressoir.Capacite> capacites = new ArrayList<>(p.getCapacites());
            boolean removed = capacites.removeIf(c -> key.equals(c.getDate()));
            if (!removed) {
                throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Aucune capacité spécifique n'est définie à cette date");
            }
            p.setCapacites(capacites);
            return toView(pressoirRepository.save(p));
        }
    }

    // ── Internals ────────────────────────────────────────────────────────────

    private Pressoir find(String id) {
        return pressoirRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Pressoir introuvable"));
    }

    private static int effective(Pressoir p, String date) {
        return p.getCapacites().stream()
                .filter(c -> date != null && date.equals(c.getDate()))
                .map(Pressoir.Capacite::getKg)
                .findFirst()
                .orElse(p.getCapaciteParDefautKg());
    }

    private PressoirView toView(Pressoir p) {
        LocalDate today = Dates.parseDate(Dates.todayIso());
        List<PressoirView.Jour> jours = new ArrayList<>();
        for (int i = 0; i < JOURS_AFFICHES; i++) {
            String date = today.plusDays(i).toString();
            jours.add(new PressoirView.Jour(date, effective(p, date)));
        }
        return PressoirView.from(p, effective(p, today.toString()), jours);
    }

    private static LocalDate parseDay(String date) {
        try {
            return Dates.parseDate(date);
        } catch (DateTimeParseException | NullPointerException e) {
            throw invalid("Date invalide (format attendu : AAAA-MM-JJ)", "date : format AAAA-MM-JJ attendu");
        }
    }

    private void apply(Pressoir target, Pressoir req) {
        target.setNom(req.getNom().trim());
        target.setLatitude(req.getLatitude());
        target.setLongitude(req.getLongitude());
        target.setCapaciteParDefautKg(req.getCapaciteParDefautKg());
    }

    private void validate(Pressoir req) {
        List<String> errors = new ArrayList<>();
        if (req.getNom() == null || req.getNom().isBlank()) errors.add("nom : obligatoire");
        if (req.getLatitude() < -90 || req.getLatitude() > 90) {
            errors.add("latitude : doit être comprise entre -90 et 90");
        }
        if (req.getLongitude() < -180 || req.getLongitude() > 180) {
            errors.add("longitude : doit être comprise entre -180 et 180");
        }
        if (req.getCapaciteParDefautKg() <= 0) {
            errors.add("capaciteParDefautKg : doit être supérieure à 0");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Les données du pressoir sont invalides", errors);
        }
    }

    private void checkUnique(String nom, String exceptId) {
        String wanted = nom.trim();
        boolean duplicate = pressoirRepository.findAll().stream()
                .anyMatch(p -> !p.getId().equals(exceptId) && wanted.equalsIgnoreCase(p.getNom()));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "PRESSOIR_DUPLICATE",
                    "Un pressoir portant ce nom existe déjà", List.of("nom : déjà utilisé"));
        }
    }

    private static ApiException invalid(String message, String detail) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, List.of(detail));
    }
}
