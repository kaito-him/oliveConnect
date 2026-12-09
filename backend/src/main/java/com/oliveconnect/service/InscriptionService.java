package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.InscriptionRequest;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.view.UtilisateurView;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InscriptionService {

    private final Object registerLock = new Object();

    private final UtilisateurRepository utilisateurRepository;
    private final NotificationService notificationService;

    public InscriptionService(UtilisateurRepository utilisateurRepository,
                              NotificationService notificationService) {
        this.utilisateurRepository = utilisateurRepository;
        this.notificationService = notificationService;
    }

    public UtilisateurView register(InscriptionRequest request) {
        String password = request.getMotDePasse();
        boolean hasLetter = password.chars().anyMatch(Character::isLetter);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        if (!hasLetter || !hasDigit) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "WEAK_PASSWORD",
                    "Le mot de passe est trop faible",
                    List.of("Le mot de passe doit contenir au moins une lettre et un chiffre"));
        }

        String email = request.getEmail().trim();
        String commune = request.getCommune() == null ? "" : request.getCommune().trim();

        Utilisateur saved;
        // Check-then-save must be atomic, otherwise two concurrent requests could both pass.
        synchronized (registerLock) {
            if (utilisateurRepository.findByEmail(email).isPresent()) {
                throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED",
                        "Cette adresse e-mail est déjà utilisée",
                        List.of("email : adresse déjà utilisée"));
            }
            Utilisateur u = new Utilisateur();
            u.setNom(request.getNom().trim());
            u.setPrenom(request.getPrenom().trim());
            u.setEmail(email);
            u.setTelephone(request.getTelephone().trim());
            if (!commune.isEmpty()) u.setCommune(commune);
            u.setRole(Role.AGRICULTEUR.name()); // never taken from the client
            u.setStatut("EN_ATTENTE");
            u.setMotDePasseHash(PasswordHasher.hash(password));
            u.setDateCreation(Dates.nowIso());
            saved = utilisateurRepository.save(u);
        }

        notificationService.notifyRole(Role.ADMINISTRATEUR,
                "Nouvelle demande d'inscription : " + saved.getPrenom() + " " + saved.getNom(),
                "NORMALE");

        return UtilisateurView.from(saved);
    }
}
