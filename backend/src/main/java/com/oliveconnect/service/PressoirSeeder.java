package com.oliveconnect.service;

import com.oliveconnect.model.Pressoir;
import com.oliveconnect.repository.PressoirRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class PressoirSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PressoirSeeder.class);
    static final String NOM = "Pressoir Coopératif de Sfax";

    private final PressoirRepository pressoirRepository;

    @Value("${oliveconnect.seed:true}")
    private boolean seedEnabled;

    public PressoirSeeder(PressoirRepository pressoirRepository) {
        this.pressoirRepository = pressoirRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;
        if (pressoirRepository.findByNom(NOM).isPresent()) return;

        Pressoir p = new Pressoir();
        p.setNom(NOM);
        p.setLatitude(34.7500);
        p.setLongitude(10.7400);
        p.setCapaciteParDefautKg(5000);
        pressoirRepository.save(p);
        log.info("Pressoir de démonstration créé");
    }
}
