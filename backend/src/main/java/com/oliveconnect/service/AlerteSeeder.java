package com.oliveconnect.service;

import com.oliveconnect.model.TypeAlerte;
import com.oliveconnect.repository.TypeAlerteRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class AlerteSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AlerteSeeder.class);

    private final TypeAlerteRepository typeAlerteRepository;

    @Value("${oliveconnect.seed:true}")
    private boolean seedEnabled;

    public AlerteSeeder(TypeAlerteRepository typeAlerteRepository) {
        this.typeAlerteRepository = typeAlerteRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;
        seedType("MATURITE_OPTIMALE", "Maturité optimale");
        seedType("PLUIE", "Pluie annoncée");
        seedType("RAVAGEURS", "Ravageurs");
        seedType("AUTRE", "Autre");
        log.info("Types d'alerte initialisés");
    }

    private void seedType(String code, String libelle) {
        boolean exists = typeAlerteRepository.findByCode(code).isPresent();
        if (exists) return;
        TypeAlerte t = new TypeAlerte();
        t.setCode(code);
        t.setLibelle(libelle);
        t.setActif(true);
        typeAlerteRepository.save(t);
    }
}
