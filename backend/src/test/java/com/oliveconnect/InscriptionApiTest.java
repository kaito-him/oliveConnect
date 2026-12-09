package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Notification;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class InscriptionApiTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private String body(String email, String password, String extra) {
        return "<inscription><nom>Ben Salah</nom><prenom>Amine</prenom><email>" + email + "</email>"
                + "<telephone>+216 98 123 456</telephone><commune>Sfax</commune>"
                + "<motDePasse>" + password + "</motDePasse>" + extra + "</inscription>";
    }

    @Test
    void register_success_createsPendingFarmer_andIgnoresClientRole() throws Exception {
        xmlPost("/auth/register", body("nouveau@test.tn", "Motdepasse1",
                "<role>ADMINISTRATEUR</role><statut>ACTIF</statut>"), null)
                .andExpect(status().isCreated())
                .andExpect(xpath("/utilisateur/statut").string("EN_ATTENTE"))
                .andExpect(xpath("/utilisateur/role").string("AGRICULTEUR"))
                .andExpect(xpath("/utilisateur/email").string("nouveau@test.tn"))
                .andExpect(content().string(not(containsString("motDePasse"))));

        Utilisateur saved = utilisateurRepository.findByEmail("nouveau@test.tn").orElseThrow();
        assertEquals("EN_ATTENTE", saved.getStatut());
        assertEquals("AGRICULTEUR", saved.getRole());
        assertTrue(PasswordHasher.verify("Motdepasse1", saved.getMotDePasseHash()));
    }

    @Test
    void register_duplicateEmail_caseInsensitive_returns409() throws Exception {
        xmlPost("/auth/register", body("doublon@test.tn", "Motdepasse1", ""), null)
                .andExpect(status().isCreated());
        xmlPost("/auth/register", body("DOUBLON@Test.tn", "Motdepasse1", ""), null)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("EMAIL_ALREADY_USED"));
    }

    @Test
    void register_weakPassword_returns422() throws Exception {
        xmlPost("/auth/register", body("faible1@test.tn", "abcdefghij", ""), null)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/auth/register", body("faible2@test.tn", "1234567890", ""), null)
                .andExpect(status().isUnprocessableEntity());
        org.junit.jupiter.api.Assertions.assertTrue(
                utilisateurRepository.findByEmail("faible1@test.tn").isEmpty());
    }

    @Test
    void register_invalidFields_returns422() throws Exception {
        xmlPost("/auth/register", body("pas-un-email", "Motdepasse1", ""), null)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/auth/register", body("court@test.tn", "a1", ""), null)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/auth/register",
                body("tel@test.tn", "Motdepasse1", "").replace("+216 98 123 456", "abc"), null)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void register_notifiesActiveAdministrators() throws Exception {
        Utilisateur admin = new Utilisateur();
        admin.setEmail("admin-notif@test.tn");
        admin.setNom("Admin");
        admin.setPrenom("Notif");
        admin.setTelephone("00000000");
        admin.setRole("ADMINISTRATEUR");
        admin.setStatut("ACTIF");
        admin.setMotDePasseHash(PasswordHasher.hash("Passw0rd!"));
        admin.setDateCreation(Dates.nowIso());
        admin = utilisateurRepository.save(admin);

        xmlPost("/auth/register", body("notif@test.tn", "Motdepasse1", ""), null)
                .andExpect(status().isCreated());

        String adminId = admin.getId();
        boolean found = notificationRepository.findByDestinataireId(adminId).stream()
                .map(Notification::getMessage)
                .anyMatch("Nouvelle demande d'inscription : Amine Ben Salah"::equals);
        assertTrue(found, "l'administrateur doit recevoir une notification");
    }
}
