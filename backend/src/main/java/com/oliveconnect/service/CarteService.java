package com.oliveconnect.service;

import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Alerte;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.AlerteRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.CarteDetailView;
import com.oliveconnect.view.CartePublicView;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CarteService {

    private static final Set<String> STAFF_ROLES = Set.of(
        "RESPONSABLE_COLLECTE", 
        "CHEF_EQUIPE", 
        "RESPONSABLE_LOGISTIQUE", 
        "ADMINISTRATEUR"
    );

    private final VergerRepository vergerRepo;
    private final VarieteRepository varieteRepo;
    private final RecolteRepository recolteRepo;
    private final AlerteRepository alerteRepo;
    private final UtilisateurRepository utilisateurRepo;

    public CarteService(
        VergerRepository vergerRepo,
        VarieteRepository varieteRepo,
        RecolteRepository recolteRepo,
        AlerteRepository alerteRepo,
        UtilisateurRepository utilisateurRepo
    ) {
        this.vergerRepo = vergerRepo;
        this.varieteRepo = varieteRepo;
        this.recolteRepo = recolteRepo;
        this.alerteRepo = alerteRepo;
        this.utilisateurRepo = utilisateurRepo;
    }

    public CartePublicView getPublicCarte() {
        List<Verger> vergers = vergerRepo.findAll();
        Map<String, String> varieteNames = varieteRepo.findAll().stream()
            .collect(Collectors.toMap(Variete::getId, Variete::getNom));

        CartePublicView view = new CartePublicView();
        
        for (Verger v : vergers) {
            String varieteNom = varieteNames.getOrDefault(v.getVarieteId(), "");
            String statutRecolte = deriveStatutRecolte(v.getId());
            
            view.getVergers().add(new CartePublicView.VergerPublic(
                v.getId(),
                v.getLatitude(),
                v.getLongitude(),
                varieteNom,
                v.getMaturite(),
                statutRecolte
            ));
        }
        
        return view;
    }

    public CarteDetailView getDetailCarte() {
        AuthContext.CurrentUser user = AuthContext.current();
        String userId = user.getId();
        String userRole = user.getRole().name();
        
        boolean isStaff = STAFF_ROLES.contains(userRole);
        boolean isFarmer = "AGRICULTEUR".equals(userRole);
        
        List<Verger> vergers = vergerRepo.findAll();
        Map<String, String> varieteNames = varieteRepo.findAll().stream()
            .collect(Collectors.toMap(Variete::getId, Variete::getNom));
        Map<String, String> agriculteurNames = utilisateurRepo.findAll().stream()
            .collect(Collectors.toMap(Utilisateur::getId, u -> u.getNom() + " " + u.getPrenom()));
        Map<String, List<Alerte>> alertesByVerger = alerteRepo.findAll().stream()
            .filter(a -> Set.of("NOUVELLE", "EN_COURS_DE_TRAITEMENT").contains(a.getStatut()))
            .collect(Collectors.groupingBy(Alerte::getVergerId));

        CarteDetailView view = new CarteDetailView();
        
        for (Verger v : vergers) {
            boolean isOwner = userId.equals(v.getAgriculteurId());
            
            // Farmer sees detail only for own vergers
            if (isFarmer && !isOwner) {
                // Add as public view
                CarteDetailView.VergerDetail detail = new CarteDetailView.VergerDetail();
                detail.setId(v.getId());
                detail.setLatitude(Math.round(v.getLatitude() * 100.0) / 100.0);
                detail.setLongitude(Math.round(v.getLongitude() * 100.0) / 100.0);
                detail.setVarieteNom(varieteNames.getOrDefault(v.getVarieteId(), ""));
                detail.setMaturite(v.getMaturite());
                detail.setStatutRecolte(deriveStatutRecolte(v.getId()));
                detail.setPropre(false);
                view.getVergers().add(detail);
            } else {
                // Full detail for staff or owner
                CarteDetailView.VergerDetail detail = new CarteDetailView.VergerDetail();
                detail.setId(v.getId());
                detail.setLatitude(v.getLatitude());
                detail.setLongitude(v.getLongitude());
                detail.setVarieteNom(varieteNames.getOrDefault(v.getVarieteId(), ""));
                detail.setMaturite(v.getMaturite());
                detail.setStatutRecolte(deriveStatutRecolte(v.getId()));
                detail.setNom(v.getNom());
                detail.setParcelle(v.getParcelle());
                detail.setSuperficieHa(v.getSuperficieHa());
                detail.setAgriculteurNom(agriculteurNames.getOrDefault(v.getAgriculteurId(), ""));
                
                // Active recolte
                recolteRepo.findActiveForVerger(v.getId()).ifPresent(r -> {
                    detail.setRecolteActiveId(r.getId());
                    detail.setRecolteActiveStatut(r.getStatut());
                });
                
                // Open alertes
                detail.setAlertesOuvertesCount(
                    alertesByVerger.getOrDefault(v.getId(), List.of()).size()
                );
                
                detail.setPropre(isOwner);
                view.getVergers().add(detail);
            }
        }
        
        return view;
    }

    private String deriveStatutRecolte(String vergerId) {
        return recolteRepo.findByVergerId(vergerId).stream()
            .filter(r -> !"ANNULEE".equals(r.getStatut()))
            .max(Comparator.comparing(r -> r.getDateDeclaration() != null ? r.getDateDeclaration() : ""))
            .map(r -> {
                String statut = r.getStatut();
                if ("DECLAREE".equals(statut) || "COMPLEMENT_DEMANDE".equals(statut) || "VALIDEE".equals(statut)) {
                    return "EN_ATTENTE";
                } else if ("PLANIFIEE".equals(statut)) {
                    return "PLANIFIEE";
                } else if ("EN_COURS".equals(statut)) {
                    return "EN_COURS";
                } else if ("RECOLTEE".equals(statut)) {
                    return "RECOLTEE";
                }
                return "AUCUNE";
            })
            .orElse("AUCUNE");
    }
}
