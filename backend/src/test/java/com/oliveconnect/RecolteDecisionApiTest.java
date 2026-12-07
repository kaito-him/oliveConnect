package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class RecolteDecisionApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private RecolteRepository recolteRepository;
    @Autowired private NotificationRepository notificationRepository;

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@decision.tn");
        u.setNom("Nom");
        u.setPrenom("Prenom");
        u.setTelephone("00000000");
        u.setRole(role);
        u.setStatut("ACTIF");
        u.setMotDePasseHash(PasswordHasher.hash("Passw0rd!"));
        u.setDateCreation(Dates.nowIso());
        return utilisateurRepository.save(u);
    }

    private String tokenFor(Utilisateur u) {
        Session s = new Session();
        s.setId(UUID.randomUUID().toString());
        s.setUtilisateurId(u.getId());
        s.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(), 8));
        sessionRepository.save(s);
        return s.getId();
    }

    private Recolte newRecolte(Utilisateur farmer, String type, String statut, String dateDeclaration) {
        Variete variete = new Variete();
        variete.setNom("Var-" + UUID.randomUUID().toString().substring(0, 6));
        variete.setActif(true);
        varieteRepository.save(variete);
        Verger v = new Verger();
        v.setAgriculteurId(farmer.getId());
        v.setNom("Verger " + UUID.randomUUID().toString().substring(0, 6));
        v.setParcelle("P-1");
        v.setVarieteId(variete.getId());
        v.setSuperficieHa(3);
        v.setLatitude(34.7);
        v.setLongitude(10.7);
        v.setStatut("A_RECOLTER");
        v.setMaturite("VERTE");
        vergerRepository.save(v);

        Recolte r = new Recolte();
        r.setVergerId(v.getId());
        r.setAgriculteurId(farmer.getId());
        r.setType(type);
        if ("PLANIFIEE".equals(type)) r.setDateSouhaitee("2030-01-15"); else r.setMotif("AUTRE");
        r.setQuantiteEstimeeKg(300);
        r.setStatut(statut);
        r.setDateDeclaration(dateDeclaration);
        return recolteRepository.save(r);
    }

    private static final String MOTIF = "<decision><motif>Verger non accessible</motif></decision>";
    private static final String MESSAGE = "<decision><message>Précisez la variété</message></decision>";

    @Test
    void valider_setsValidee_notifiesFarmer() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-11-01T08:00:00");

        xmlPost("/recoltes/" + r.getId() + "/valider", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/recolte/statut").string("VALIDEE"));

        assertTrue(notificationRepository.findByDestinataireId(farmer.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("acceptée")));
    }

    @Test
    void refuser_storesMotif_andNotificationIncludesIt() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(farmer, "URGENTE", "DECLAREE", "2026-11-01T08:00:00");

        xmlPost("/recoltes/" + r.getId() + "/refuser", MOTIF, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/recolte/statut").string("REFUSEE"))
                .andExpect(xpath("/recolte/motifRefus").string("Verger non accessible"));

        assertTrue(notificationRepository.findByDestinataireId(farmer.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("Verger non accessible")));
    }

    @Test
    void demanderComplement_storesMessage_andNotifies() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-11-01T08:00:00");

        xmlPost("/recoltes/" + r.getId() + "/demander-complement", MESSAGE, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/recolte/statut").string("COMPLEMENT_DEMANDE"))
                .andExpect(xpath("/recolte/messageComplement").string("Précisez la variété"));

        assertTrue(notificationRepository.findByDestinataireId(farmer.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("Précisez la variété")));
    }

    @Test
    void missingMotifOrMessage_is422() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-11-01T08:00:00");

        xmlPost("/recoltes/" + r.getId() + "/refuser", "<decision/>", token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/recoltes/" + r.getId() + "/refuser", "<decision><motif>  </motif></decision>", token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/recoltes/" + r.getId() + "/demander-complement", "<decision/>", token)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void wrongRole_is403() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Recolte r = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-11-01T08:00:00");
        xmlPost("/recoltes/" + r.getId() + "/valider", "", tokenFor(farmer)).andExpect(status().isForbidden());
        xmlPost("/recoltes/" + r.getId() + "/valider", "", tokenFor(newUser("ADMINISTRATEUR")))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidTransition_is409() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-11-01T08:00:00");

        xmlPost("/recoltes/" + r.getId() + "/valider", "", token).andExpect(status().isOk());
        xmlPost("/recoltes/" + r.getId() + "/valider", "", token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("INVALID_TRANSITION"));
        xmlPost("/recoltes/" + r.getId() + "/refuser", MOTIF, token).andExpect(status().isConflict());
        xmlPost("/recoltes/" + r.getId() + "/demander-complement", MESSAGE, token).andExpect(status().isConflict());
    }

    @Test
    void priorityOrdering_putsUrgentFirst_thenOlderFirst() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte oldPlanned = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-01-01T08:00:00");
        Recolte newPlanned = newRecolte(farmer, "PLANIFIEE", "DECLAREE", "2026-02-01T08:00:00");
        Recolte newUrgent = newRecolte(farmer, "URGENTE", "DECLAREE", "2026-03-01T08:00:00");

        String xml = xmlGet("/recoltes?statut=DECLAREE&tri=priorite", token)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        int urgent = xml.indexOf(newUrgent.getId());
        int old = xml.indexOf(oldPlanned.getId());
        int recent = xml.indexOf(newPlanned.getId());
        assertTrue(urgent >= 0 && old >= 0 && recent >= 0);
        assertTrue(urgent < old, "urgent first");
        assertTrue(old < recent, "older declaration first");
    }
}
