package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class UtilisateurApiTest extends AbstractApiTest {

    private static final String PASSWORD = "Passw0rd!";

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private Utilisateur newUser(String role, String statut) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@compte.tn");
        u.setNom("Nom" + role.charAt(0));
        u.setPrenom("Prenom");
        u.setTelephone("00000000");
        u.setRole(role);
        u.setStatut(statut);
        u.setMotDePasseHash(PasswordHasher.hash(PASSWORD));
        u.setDateCreation(Dates.nowIso());
        return utilisateurRepository.save(u);
    }

    /** Real session for a stored user (AbstractApiTest.token(...) does not use the user id). */
    private String tokenFor(Utilisateur u) {
        Session s = new Session();
        s.setId(UUID.randomUUID().toString());
        s.setUtilisateurId(u.getId());
        s.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(), 8));
        sessionRepository.save(s);
        return s.getId();
    }

    /** Shared database: make {@code keep} the only ACTIF administrator. */
    private void makeOnlyActiveAdmin(Utilisateur keep) {
        for (Utilisateur a : utilisateurRepository.findByRole("ADMINISTRATEUR")) {
            if ("ACTIF".equals(a.getStatut()) && !a.getId().equals(keep.getId())) {
                a.setStatut("DESACTIVE");
                utilisateurRepository.save(a);
            }
        }
    }

    private String compteXml(String email, String role, String password) {
        return "<compte><nom>Gharbi</nom><prenom>Salma</prenom><email>" + email + "</email>"
                + "<telephone>98 123 456</telephone><commune>Sfax</commune><role>" + role + "</role>"
                + (password == null ? "" : "<motDePasse>" + password + "</motDePasse>") + "</compte>";
    }

    private String loginXml(String email) {
        return "<login><email>" + email + "</email><motDePasse>" + PASSWORD + "</motDePasse></login>";
    }

    @Test
    void validatePendingAccount_activatesItAssignsRole_notifiesAndAllowsLogin() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        Utilisateur pending = newUser("AGRICULTEUR", "EN_ATTENTE");
        String adminToken = tokenFor(admin);

        xmlPost("/auth/login", loginXml(pending.getEmail()), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_PENDING"));

        xmlPost("/utilisateurs/" + pending.getId() + "/valider",
                "<decision><role>CHEF_EQUIPE</role></decision>", adminToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/statut").string("ACTIF"))
                .andExpect(xpath("/utilisateur/role").string("CHEF_EQUIPE"));

        assertTrue(notificationRepository.findByDestinataireId(pending.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("validée")));
        xmlPost("/auth/login", loginXml(pending.getEmail()), null).andExpect(status().isOk());
    }

    @Test
    void validateWithoutBody_keepsRole() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        Utilisateur pending = newUser("AGRICULTEUR", "EN_ATTENTE");
        xmlPost("/utilisateurs/" + pending.getId() + "/valider", "", tokenFor(admin))
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/role").string("AGRICULTEUR"));
    }

    @Test
    void refuse_blocksLoginWithAccountRefused() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        Utilisateur pending = newUser("AGRICULTEUR", "EN_ATTENTE");
        xmlPost("/utilisateurs/" + pending.getId() + "/refuser", "", tokenFor(admin))
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/statut").string("REFUSE"));
        xmlPost("/auth/login", loginXml(pending.getEmail()), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_REFUSED"));
    }

    @Test
    void nonAdmin_isForbidden_andAnonymousIsUnauthorized() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR", "ACTIF");
        String farmerToken = tokenFor(farmer);
        xmlGet("/utilisateurs", farmerToken).andExpect(status().isForbidden());
        xmlPost("/utilisateurs/" + farmer.getId() + "/desactiver", "", farmerToken)
                .andExpect(status().isForbidden());
        xmlGet("/utilisateurs").andExpect(status().isUnauthorized());
    }

    @Test
    void lastActiveAdmin_cannotBeDeactivatedNorDemoted() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        makeOnlyActiveAdmin(admin);
        String token = tokenFor(admin);

        xmlPost("/utilisateurs/" + admin.getId() + "/desactiver", "", token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("LAST_ADMIN"));
        xmlPut("/utilisateurs/" + admin.getId(), compteXml(admin.getEmail(), "AGRICULTEUR", null), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("LAST_ADMIN"));
        assertEquals("ACTIF", utilisateurRepository.findById(admin.getId()).orElseThrow().getStatut());
    }

    @Test
    void adminCannotActOnHimself_butCanDeactivateAnotherAdmin_whichEndsItsSessions() throws Exception {
        Utilisateur a = newUser("ADMINISTRATEUR", "ACTIF");
        Utilisateur b = newUser("ADMINISTRATEUR", "ACTIF");
        String tokenA = tokenFor(a);
        String tokenB = tokenFor(b);

        xmlPost("/utilisateurs/" + a.getId() + "/desactiver", "", tokenA)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("SELF_ACTION_FORBIDDEN"));
        xmlPut("/utilisateurs/" + a.getId(), compteXml(a.getEmail(), "AGRICULTEUR", null), tokenA)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("SELF_ACTION_FORBIDDEN"));

        xmlGet("/auth/me", tokenB).andExpect(status().isOk());
        xmlPost("/utilisateurs/" + b.getId() + "/desactiver", "", tokenA)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/statut").string("DESACTIVE"));
        assertFalse(sessionRepository.findById(tokenB).isPresent(), "sessions of B must be deleted");
        xmlGet("/auth/me", tokenB).andExpect(status().isUnauthorized());
        xmlPost("/auth/login", loginXml(b.getEmail()), null)
                .andExpect(status().isForbidden())
                .andExpect(xpath("/error/code").string("ACCOUNT_DISABLED"));

        xmlPost("/utilisateurs/" + b.getId() + "/reactiver", "", tokenA)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/statut").string("ACTIF"));
    }

    @Test
    void invalidTransitions_return409() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        Utilisateur active = newUser("AGRICULTEUR", "ACTIF");
        Utilisateur pending = newUser("AGRICULTEUR", "EN_ATTENTE");
        String token = tokenFor(admin);

        xmlPost("/utilisateurs/" + active.getId() + "/valider", "", token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("INVALID_TRANSITION"));
        xmlPost("/utilisateurs/" + active.getId() + "/refuser", "", token)
                .andExpect(status().isConflict());
        xmlPost("/utilisateurs/" + pending.getId() + "/desactiver", "", token)
                .andExpect(status().isConflict());
        xmlPost("/utilisateurs/" + pending.getId() + "/reactiver", "", token)
                .andExpect(status().isConflict());
        xmlPost("/utilisateurs/inconnu/valider", "", token).andExpect(status().isNotFound());
    }

    @Test
    void createUpdateAndList() throws Exception {
        Utilisateur admin = newUser("ADMINISTRATEUR", "ACTIF");
        String token = tokenFor(admin);
        String email = UUID.randomUUID().toString().substring(0, 8) + "@creation.tn";

        String body = xmlPost("/utilisateurs", compteXml(email, "CHEF_EQUIPE", "Motdepasse1"), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/utilisateur/statut").string("ACTIF"))
                .andExpect(xpath("/utilisateur/role").string("CHEF_EQUIPE"))
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll("(?s).*<utilisateur id=\"([^\"]+)\".*", "$1");

        xmlPost("/auth/login", loginXml(email).replace(PASSWORD, "Motdepasse1"), null)
                .andExpect(status().isOk());

        xmlPost("/utilisateurs", compteXml(email.toUpperCase(), "CHEF_EQUIPE", "Motdepasse1"), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("EMAIL_ALREADY_USED"));
        xmlPost("/utilisateurs", compteXml("autre@creation.tn", "CHEF_EQUIPE", null), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/utilisateurs", compteXml("autre@creation.tn", "CHEF_EQUIPE", "abcdefgh"), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/utilisateurs", compteXml("autre@creation.tn", "PIRATE", "Motdepasse1"), token)
                .andExpect(status().isUnprocessableEntity());

        // email is immutable: a different email in the body is ignored
        xmlPut("/utilisateurs/" + id,
                compteXml("autre@creation.tn", "AGRICULTEUR", null).replace("Gharbi", "Renomme"), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/nom").string("Renomme"))
                .andExpect(xpath("/utilisateur/role").string("AGRICULTEUR"))
                .andExpect(xpath("/utilisateur/email").string(email));

        xmlGet("/utilisateurs?q=RENOMME&statut=ACTIF&role=AGRICULTEUR", token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/utilisateurs/utilisateur)").number(1.0));
        xmlGet("/utilisateurs?statut=NIMPORTE", token).andExpect(status().isUnprocessableEntity());
        xmlGet("/utilisateurs/" + id, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/utilisateur/email").string(email));
    }
}
