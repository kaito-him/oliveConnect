package com.oliveconnect.service;

import com.oliveconnect.model.*;
import com.oliveconnect.repository.*;
import com.oliveconnect.view.DashboardView;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TourneeRepository tourneeRepository;
    private final RecolteRepository recolteRepository;
    private final AlerteRepository alerteRepository;
    private final VergerRepository vergerRepository;
    private final VarieteRepository varieteRepository;
    private final PressoirRepository pressoirRepository;

    public DashboardService(
        TourneeRepository tourneeRepository,
        RecolteRepository recolteRepository,
        AlerteRepository alerteRepository,
        VergerRepository vergerRepository,
        VarieteRepository varieteRepository,
        PressoirRepository pressoirRepository
    ) {
        this.tourneeRepository = tourneeRepository;
        this.recolteRepository = recolteRepository;
        this.alerteRepository = alerteRepository;
        this.vergerRepository = vergerRepository;
        this.varieteRepository = varieteRepository;
        this.pressoirRepository = pressoirRepository;
    }

    public DashboardView getDashboard(String debutStr, String finStr) {
        LocalDate debut = debutStr != null ? LocalDate.parse(debutStr) : LocalDate.now().minusDays(30);
        LocalDate fin = finStr != null ? LocalDate.parse(finStr) : LocalDate.now();

        DashboardView view = new DashboardView();

        // Tournées terminées ou clôturées dans la période
        List<Tournee> tourneesRecolte = tourneeRepository.findAll().stream()
            .filter(t -> Set.of("TERMINEE", "CLOTUREE").contains(t.getStatut()))
            .filter(t -> {
                try {
                    LocalDate d = LocalDate.parse(t.getDate());
                    return !d.isBefore(debut) && !d.isAfter(fin);
                } catch (Exception e) {
                    return false;
                }
            })
            .collect(Collectors.toList());

        // Calculate rendement
        double totalKg = tourneesRecolte.stream()
            .mapToDouble(Tournee::getQuantiteRecolteeKg)
            .sum();

        Set<String> vergerIds = new HashSet<>();
        for (Tournee t : tourneesRecolte) {
            if (t.getEtapes() != null) {
                t.getEtapes().forEach(e -> {
                    if ("RECOLTE".equals(e.getStatut()) && e.getVergerId() != null) {
                        vergerIds.add(e.getVergerId());
                    }
                });
            }
        }

        double totalHa = vergerRepository.findAll().stream()
            .filter(v -> vergerIds.contains(v.getId()))
            .mapToDouble(Verger::getSuperficieHa)
            .sum();

        double rendement = totalHa > 0 ? totalKg / totalHa : 0;
        view.setRendementKgParHa(Math.round(rendement * 10.0) / 10.0);

        // Rendement par variété
        Map<String, Double> kgParVariete = new HashMap<>();
        Map<String, Double> haParVariete = new HashMap<>();
        
        for (Tournee t : tourneesRecolte) {
            if (t.getEtapes() == null) continue;
            
            for (Tournee.Etape e : t.getEtapes()) {
                if (!"RECOLTE".equals(e.getStatut()) || e.getVergerId() == null) continue;
                
                Verger v = vergerRepository.findById(e.getVergerId()).orElse(null);
                if (v == null) continue;
                
                Variete variete = varieteRepository.findById(v.getVarieteId()).orElse(null);
                String varieteNom = variete != null ? variete.getNom() : "Inconnu";
                
                kgParVariete.merge(varieteNom, e.getQuantiteKg(), Double::sum);
                haParVariete.merge(varieteNom, v.getSuperficieHa(), (a, b) -> a);
            }
        }

        for (Map.Entry<String, Double> entry : kgParVariete.entrySet()) {
            String varieteNom = entry.getKey();
            double kg = entry.getValue();
            double ha = haParVariete.getOrDefault(varieteNom, 1.0);
            double rend = kg / ha;
            view.getRendementParVariete().add(new DashboardView.RendementVariete(varieteNom, rend));
        }

        // Délai moyen
        List<Recolte> recoltesAvecTournee = recolteRepository.findAll().stream()
            .filter(r -> r.getTourneeId() != null && r.getDateDeclaration() != null)
            .collect(Collectors.toList());

        if (!recoltesAvecTournee.isEmpty()) {
            double totalDelai = 0;
            int count = 0;
            for (Recolte r : recoltesAvecTournee) {
                Tournee t = tourneeRepository.findById(r.getTourneeId()).orElse(null);
                if (t == null || t.getDate() == null) continue;
                
                try {
                    LocalDateTime dateDecl = LocalDateTime.parse(r.getDateDeclaration());
                    LocalDate dateTournee = LocalDate.parse(t.getDate());
                    long delai = ChronoUnit.DAYS.between(dateDecl.toLocalDate(), dateTournee);
                    totalDelai += delai;
                    count++;
                } catch (Exception e) {
                    // Skip invalid dates
                }
            }
            double delaiMoyen = count > 0 ? totalDelai / count : 0;
            view.setDelaiMoyenJours(Math.round(delaiMoyen * 10.0) / 10.0);
        }

        // Taux de remplissage bennes (set to 0 as Reception doesn't exist)
        view.setTauxRemplissageBennesPct(0.0);

        // Compteurs
        Map<String, Long> recolteCounts = recolteRepository.findAll().stream()
            .collect(Collectors.groupingBy(Recolte::getStatut, Collectors.counting()));
        
        for (Map.Entry<String, Long> entry : recolteCounts.entrySet()) {
            view.getRecoltesParStatut().add(new DashboardView.CompteurStatut(entry.getKey(), entry.getValue().intValue()));
        }

        Map<String, Long> alerteCounts = alerteRepository.findAll().stream()
            .collect(Collectors.groupingBy(Alerte::getStatut, Collectors.counting()));
        
        for (Map.Entry<String, Long> entry : alerteCounts.entrySet()) {
            view.getAlertesParStatut().add(new DashboardView.CompteurStatut(entry.getKey(), entry.getValue().intValue()));
        }

        Map<String, Long> tourneeCounts = tourneeRepository.findAll().stream()
            .collect(Collectors.groupingBy(Tournee::getStatut, Collectors.counting()));
        
        for (Map.Entry<String, Long> entry : tourneeCounts.entrySet()) {
            view.getTourneesParStatut().add(new DashboardView.CompteurStatut(entry.getKey(), entry.getValue().intValue()));
        }

        view.setQuantiteTotaleRecolteeKg(totalKg);
        view.setNbVergersActifs((int) vergerRepository.findAll().stream()
            .filter(v -> Set.of("A_RECOLTER", "EN_COURS").contains(v.getStatut()))
            .count());

        // Utilisation pressoirs (empty as Reception doesn't exist)
        for (Pressoir p : pressoirRepository.findAll()) {
            view.getUtilisationPressoirs().add(
                new DashboardView.UtilisationPressoir(p.getNom(), 0, p.getCapaciteParDefautKg())
            );
        }

        return view;
    }
}
