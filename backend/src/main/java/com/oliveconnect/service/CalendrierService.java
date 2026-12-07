package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.model.*;
import com.oliveconnect.repository.*;
import com.oliveconnect.view.CalendrierView;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CalendrierService {

    private final ReservationRepository reservationRepository;
    private final TourneeRepository tourneeRepository;
    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;
    private final UtilisateurRepository utilisateurRepository;

    public CalendrierService(
        ReservationRepository reservationRepository,
        TourneeRepository tourneeRepository,
        OuvrierRepository ouvrierRepository,
        TracteurRepository tracteurRepository,
        BenneRepository benneRepository,
        UtilisateurRepository utilisateurRepository
    ) {
        this.reservationRepository = reservationRepository;
        this.tourneeRepository = tourneeRepository;
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public CalendrierView getCalendrier(String debutStr, String finStr, String typeFilter) {
        LocalDate debut, fin;
        try {
            debut = LocalDate.parse(debutStr);
            fin = LocalDate.parse(finStr);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_DATE",
                "Les dates doivent être au format YYYY-MM-DD", List.of());
        }

        if (fin.isBefore(debut)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_PERIOD",
                "La date de fin doit être après la date de début", List.of());
        }

        long days = ChronoUnit.DAYS.between(debut, fin) + 1;
        if (days > 62) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PERIOD_TOO_LONG",
                "La période ne peut pas dépasser 62 jours", List.of());
        }

        // Get reservations in period for non-cancelled tournées
        Map<String, Tournee> tournees = tourneeRepository.findAll().stream()
            .filter(t -> !"ANNULEE".equals(t.getStatut()))
            .collect(Collectors.toMap(Tournee::getId, t -> t));

        List<Reservation> allReservations = reservationRepository.findAll().stream()
            .filter(r -> {
                try {
                    LocalDate d = LocalDate.parse(r.getDate());
                    return !d.isBefore(debut) && !d.isAfter(fin);
                } catch (Exception e) {
                    return false;
                }
            })
            .filter(r -> tournees.containsKey(r.getTourneeId()))
            .collect(Collectors.toList());

        // Filter by type if specified
        if (typeFilter != null && !typeFilter.isEmpty()) {
            allReservations = allReservations.stream()
                .filter(r -> typeFilter.equals(r.getRessourceType()))
                .collect(Collectors.toList());
        }

        // Build resource list
        Set<String> resourceTypes = typeFilter != null && !typeFilter.isEmpty()
            ? Set.of(typeFilter)
            : Set.of("OUVRIER", "TRACTEUR", "BENNE", "CHEF");

        CalendrierView view = new CalendrierView();
        view.setDebut(debutStr);
        view.setFin(finStr);

        List<CalendrierView.Ressource> ressources = new ArrayList<>();

        if (resourceTypes.contains("OUVRIER")) {
            for (OuvrierSaisonnier o : ouvrierRepository.findAll()) {
                ressources.add(new CalendrierView.Ressource("OUVRIER", o.getId(), o.getNom()));
            }
        }

        if (resourceTypes.contains("TRACTEUR")) {
            for (Tracteur t : tracteurRepository.findAll()) {
                ressources.add(new CalendrierView.Ressource("TRACTEUR", t.getId(), t.getImmatriculation()));
            }
        }

        if (resourceTypes.contains("BENNE")) {
            for (Benne b : benneRepository.findAll()) {
                ressources.add(new CalendrierView.Ressource("BENNE", b.getId(), b.getCode()));
            }
        }

        if (resourceTypes.contains("CHEF")) {
            for (Utilisateur u : utilisateurRepository.findAll()) {
                if ("CHEF_EQUIPE".equals(u.getRole())) {
                    ressources.add(new CalendrierView.Ressource("CHEF", u.getId(), u.getNom() + " " + u.getPrenom()));
                }
            }
        }

        view.setRessources(ressources);

        // Build cases
        List<CalendrierView.Case> cases = new ArrayList<>();
        for (Reservation r : allReservations) {
            Tournee t = tournees.get(r.getTourneeId());
            cases.add(new CalendrierView.Case(
                r.getDate(),
                r.getCreneau(),
                r.getRessourceType(),
                r.getRessourceId(),
                r.getTourneeId(),
                t.getStatut()
            ));
        }

        view.setCases(cases);

        return view;
    }
}
