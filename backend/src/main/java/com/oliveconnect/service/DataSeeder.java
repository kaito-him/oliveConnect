package com.oliveconnect.service;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(1)
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UtilisateurRepository utilisateurRepository;
    private final ParametreService parametreService;

    @Value("${oliveconnect.seed:true}")
    private boolean seedEnabled;

    public DataSeeder(UtilisateurRepository utilisateurRepository,
                      ParametreService parametreService) {
        this.utilisateurRepository = utilisateurRepository;
        this.parametreService = parametreService;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled) return;

        // Ensure parametres exist
        parametreService.get();

        // Seed demo users (idempotent)
        seedUser("admin@oliveconnect.tn", "Admin", "Système", "ADMINISTRATEUR");
        seedUser("agriculteur@oliveconnect.tn", "Ben Ali", "Karim", "AGRICULTEUR");
        seedUser("collecte@oliveconnect.tn", "Trabelsi", "Sana", "RESPONSABLE_COLLECTE");
        seedUser("chef@oliveconnect.tn", "Hamdi", "Youssef", "CHEF_EQUIPE");
        seedUser("logistique@oliveconnect.tn", "Maatoug", "Leila", "RESPONSABLE_LOGISTIQUE");
        seedUser("pressoir@oliveconnect.tn", "Sellami", "Nabil", "RESPONSABLE_PRESSOIR");

        log.info("Données de démonstration initialisées");
    }

    private void seedUser(String email, String nom, String prenom, String role) {
        // Delete existing entry so password is always re-seeded
        utilisateurRepository.findByEmail(email)
                .ifPresent(u -> utilisateurRepository.deleteById(u.getId()));

        Utilisateur u = new Utilisateur();
        u.setEmail(email);
        u.setNom(nom);
        u.setPrenom(prenom);
        u.setTelephone("00000000");
        u.setRole(role);
        u.setStatut("ACTIF");
        u.setMotDePasseHash(PasswordHasher.hash("123"));
        u.setDateCreation(Dates.nowIso());
        utilisateurRepository.save(u);
        log.info("Utilisateur créé : {}", email);
    }
}
