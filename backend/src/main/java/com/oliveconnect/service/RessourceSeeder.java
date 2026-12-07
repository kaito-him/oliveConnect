package com.oliveconnect.service;

import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.TracteurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class RessourceSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(RessourceSeeder.class);

    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;

    @Value("${oliveconnect.seed:true}")
    private boolean seedEnabled;

    public RessourceSeeder(OuvrierRepository ouvrierRepository,
                           TracteurRepository tracteurRepository,
                           BenneRepository benneRepository) {
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;

        // Idempotent: each type is seeded only while it is still empty.
        if (ouvrierRepository.findAll().isEmpty()) {
            seedOuvrier("Mohamed Gharbi", "20111222");
            seedOuvrier("Fatma Jebali", "21333444");
            seedOuvrier("Ali Chaabane", "22555666");
            seedOuvrier("Salma Mrad", "23777888");
        }
        if (tracteurRepository.findAll().isEmpty()) {
            seedTracteur("123 TUN 4567");
            seedTracteur("234 TUN 8901");
        }
        if (benneRepository.findAll().isEmpty()) {
            seedBenne("BEN-800", 800);
            seedBenne("BEN-1000", 1000);
            seedBenne("BEN-1200", 1200);
        }
        log.info("Ressources de démonstration initialisées");
    }

    private void seedOuvrier(String nom, String telephone) {
        OuvrierSaisonnier o = new OuvrierSaisonnier();
        o.setNom(nom);
        o.setTelephone(telephone);
        o.setDisponible(true);
        ouvrierRepository.save(o);
    }

    private void seedTracteur(String immatriculation) {
        Tracteur t = new Tracteur();
        t.setImmatriculation(immatriculation);
        t.setEtat("BON");
        t.setDisponible(true);
        tracteurRepository.save(t);
    }

    private void seedBenne(String code, int capaciteKg) {
        Benne b = new Benne();
        b.setCode(code);
        b.setCapaciteKg(capaciteKg);
        b.setEtat("BON");
        b.setDisponible(true);
        benneRepository.save(b);
    }
}
