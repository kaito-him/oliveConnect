package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Reservation;
import com.oliveconnect.model.Tournee;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.ReservationRepository;
import com.oliveconnect.repository.TourneeRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.view.DisponibilitesView;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/** Which resources are free on a date/slot, and how much room each pressoir has left. */
@Service
public class DisponibiliteService {

    static final Set<String> CRENEAUX = Set.of("MATIN", "APRES_MIDI", "JOURNEE");

    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PressoirRepository pressoirRepository;
    private final ReservationRepository reservationRepository;
    private final TourneeRepository tourneeRepository;
    private final PressoirService pressoirService;

    public DisponibiliteService(OuvrierRepository ouvrierRepository,
                                TracteurRepository tracteurRepository,
                                BenneRepository benneRepository,
                                UtilisateurRepository utilisateurRepository,
                                PressoirRepository pressoirRepository,
                                ReservationRepository reservationRepository,
                                TourneeRepository tourneeRepository,
                                PressoirService pressoirService) {
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.pressoirRepository = pressoirRepository;
        this.reservationRepository = reservationRepository;
        this.tourneeRepository = tourneeRepository;
        this.pressoirService = pressoirService;
    }

    // ── Public API ───────────────────────────────────────────────────────────

    public DisponibilitesView get(String date, String creneau) {
        checkDate(date);
        checkCreneau(creneau);
        Set<String> reserved = reservedIds(date, creneau);

        DisponibilitesView v = new DisponibilitesView();
        v.setDate(date);
        v.setCreneau(creneau);
        for (OuvrierSaisonnier o : freeOuvriers(reserved)) {
            v.getOuvriers().add(new DisponibilitesView.Ouvrier(o.getId(), o.getNom(), o.getTelephone()));
        }
        for (Tracteur t : freeTracteurs(reserved)) {
            v.getTracteurs().add(new DisponibilitesView.Tracteur(t.getId(), t.getImmatriculation()));
        }
        for (Benne b : freeBennes(reserved)) {
            v.getBennes().add(new DisponibilitesView.Benne(b.getId(), b.getCode(), b.getCapaciteKg()));
        }
        for (Utilisateur u : freeChefs(reserved)) {
            v.getChefsEquipe().add(new DisponibilitesView.Chef(u.getId(), u.getPrenom() + " " + u.getNom()));
        }
        pressoirRepository.findAll().stream()
                .sorted(Comparator.comparing(Pressoir::getNom, String.CASE_INSENSITIVE_ORDER))
                .forEach(p -> v.getPressoirs().add(new DisponibilitesView.Pressoir(
                        p.getId(), p.getNom(), pressoirService.capaciteLe(p.getId(), date),
                        capaciteRestanteKg(p.getId(), date))));
        return v;
    }

    /** Ids (any resource type) reserved on {@code date} for a slot overlapping {@code creneau}. */
    public Set<String> reservedIds(String date, String creneau) {
        Set<String> ids = new HashSet<>();
        for (Reservation r : reservationRepository.findByDate(date)) {
            if (overlap(r.getCreneau(), creneau)) ids.add(r.getRessourceId());
        }
        return ids;
    }

    /** Same date and (either slot is JOURNEE or both slots are equal). */
    public static boolean overlap(String a, String b) {
        return "JOURNEE".equals(a) || "JOURNEE".equals(b) || (a != null && a.equals(b));
    }

    /** Pressoir capacity of the day minus the volume of its non-cancelled tournées of that day. */
    public double capaciteRestanteKg(String pressoirId, String date) {
        double used = tourneeRepository.findActiveByDate(date).stream()
                .filter(t -> pressoirId.equals(t.getPressoirId()))
                .mapToDouble(Tournee::getVolumeEstimeKg)
                .sum();
        return pressoirService.capaciteLe(pressoirId, date) - used;
    }

    public List<OuvrierSaisonnier> freeOuvriers(Set<String> reserved) {
        return ouvrierRepository.findAll().stream()
                .filter(OuvrierSaisonnier::isDisponible)
                .filter(o -> !reserved.contains(o.getId()))
                .sorted(Comparator.comparing(OuvrierSaisonnier::getNom, String.CASE_INSENSITIVE_ORDER))
                .collect(Collectors.toList());
    }

    public List<Tracteur> freeTracteurs(Set<String> reserved) {
        return tracteurRepository.findAll().stream()
                .filter(t -> t.isDisponible() && "BON".equals(t.getEtat()))
                .filter(t -> !reserved.contains(t.getId()))
                .sorted(Comparator.comparing(Tracteur::getImmatriculation, String.CASE_INSENSITIVE_ORDER))
                .collect(Collectors.toList());
    }

    public List<Benne> freeBennes(Set<String> reserved) {
        return benneRepository.findAll().stream()
                .filter(b -> b.isDisponible() && "BON".equals(b.getEtat()))
                .filter(b -> !reserved.contains(b.getId()))
                .sorted(Comparator.comparing(Benne::getCode, String.CASE_INSENSITIVE_ORDER))
                .collect(Collectors.toList());
    }

    public List<Utilisateur> freeChefs(Set<String> reserved) {
        return utilisateurRepository.findByRole("CHEF_EQUIPE").stream()
                .filter(u -> "ACTIF".equals(u.getStatut()))
                .filter(u -> !reserved.contains(u.getId()))
                .sorted(Comparator.comparing(Utilisateur::getNom, String.CASE_INSENSITIVE_ORDER))
                .collect(Collectors.toList());
    }

    /** True when at least one chef, ouvrier, tracteur and benne is free on this date/slot. */
    public boolean hasMinimumResources(String date, String creneau) {
        Set<String> reserved = reservedIds(date, creneau);
        return !freeChefs(reserved).isEmpty() && !freeOuvriers(reserved).isEmpty()
                && !freeTracteurs(reserved).isEmpty() && !freeBennes(reserved).isEmpty();
    }

    public static void checkDate(String date) {
        try {
            Dates.parseDate(date);
        } catch (DateTimeParseException | NullPointerException e) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Date invalide (format attendu : AAAA-MM-JJ)", List.of("date : format AAAA-MM-JJ attendu"));
        }
    }

    public static void checkCreneau(String creneau) {
        if (creneau == null || !CRENEAUX.contains(creneau)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Créneau invalide (MATIN, APRES_MIDI ou JOURNEE)", List.of("creneau : " + creneau));
        }
    }

    static LocalDate day(String date) {
        return Dates.parseDate(date);
    }
}
