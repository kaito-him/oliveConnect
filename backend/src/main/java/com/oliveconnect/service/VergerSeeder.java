package com.oliveconnect.service;

import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class VergerSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(VergerSeeder.class);

    private final VarieteRepository varieteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Value("${oliveconnect.seed:true}")
    private boolean seedEnabled;

    public VergerSeeder(VarieteRepository varieteRepository,
                        VergerRepository vergerRepository,
                        UtilisateurRepository utilisateurRepository) {
        this.varieteRepository = varieteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;

        Variete chemlali = seedVariete("Chemlali", "Variété la plus répandue dans le Sahel et la région de Sfax");
        Variete chetoui = seedVariete("Chetoui", "Variété du nord, huile fruitée");
        seedVariete("Chemchali", "Variété de la région de Sfax");

        utilisateurRepository.findByEmail("agriculteur@oliveconnect.tn").ifPresent(farmer -> {
            if (!vergerRepository.findByAgriculteurId(farmer.getId()).isEmpty()) return;
            seedVerger(farmer.getId(), "Verger Sfax Nord", "Parcelle A-12", chemlali.getId(), 12.5, 1250, 34.7406, 10.7603);
            seedVerger(farmer.getId(), "Verger El Ain", "Parcelle B-07", chetoui.getId(), 8.0, 800, 34.8000, 10.7000);
            log.info("Vergers de démonstration créés");
        });
    }

    private Variete seedVariete(String nom, String description) {
        return varieteRepository.findAll().stream()
                .filter(v -> nom.equalsIgnoreCase(v.getNom()))
                .findFirst()
                .orElseGet(() -> {
                    Variete v = new Variete();
                    v.setNom(nom);
                    v.setDescription(description);
                    v.setActif(true);
                    return varieteRepository.save(v);
                });
    }

    private void seedVerger(String agriculteurId, String nom, String parcelle, String varieteId,
                            double superficie, int arbres, double lat, double lng) {
        Verger v = new Verger();
        v.setAgriculteurId(agriculteurId);
        v.setNom(nom);
        v.setParcelle(parcelle);
        v.setVarieteId(varieteId);
        v.setSuperficieHa(superficie);
        v.setNombreArbres(arbres);
        v.setLatitude(lat);
        v.setLongitude(lng);
        v.setStatut("A_RECOLTER");
        v.setMaturite("VERTE");
        vergerRepository.save(v);
    }
}
