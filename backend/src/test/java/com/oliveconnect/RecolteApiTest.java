package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class RecolteApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private NotificationRepository notificationRepository;

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@recolte.tn");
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

    private Verger newVerger(Utilisateur farmer) {
        Variete variete = new Variete();
        variete.setNom("Var-" + UUID.randomUUID().toString().substring(0, 6));
        variete.setActif(true);
        varieteRepository.save(variete);
        Verger v = new Verger();
        v.setAgriculteurId(farmer.getId());
        v.setNom("Verger " + UUID.randomUUID().toString().substring(0, 6));
        v.setParcelle("P-1");
        v.setVarieteId(variete.getId());
        v.setSuperficieHa(4);
        v.setLatitude(34.7);
        v.setLongitude(10.7);
        v.setStatut("A_RECOLTER");
        v.setMaturite("VERTE");
        return vergerRepository.save(v);
    }

    private String planifiee(String vergerId, String date, String kg) {
        return "<recolte><vergerId>" + vergerId + "</vergerId><type>PLANIFIEE</type><dateSouhaitee>" + date
                + "</dateSouhaitee><quantiteEstimeeKg>" + kg + "</quantiteEstimeeKg></recolte>";
    }

    private String urgente(String vergerId) {
        return "<recolte><vergerId>" + vergerId + "</vergerId><type>URGENTE</type><motif>PLUIE_ANNONCEE</motif>"
                + "<quantiteEstimeeKg>500</quantiteEstimeeKg><remarques>Pluie demain</remarques></recolte>";
    }

    private String idOf(MvcResult r) throws Exception {
        String xml = r.getResponse().getContentAsString();
        int i = xml.indexOf("id=\"") + 4;
        return xml.substring(i, xml.indexOf('"', i));
    }

    @Test
    void plannedDeclaration_isCreatedAsDeclaree_andNotifiesCollecteNormally() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Utilisateur collecte = newUser("RESPONSABLE_COLLECTE");
        Verger verger = newVerger(farmer);
        String date = LocalDate.now().plusDays(3).toString();

        xmlPost("/recoltes", planifiee(verger.getId(), date, "1200"), tokenFor(farmer))
                .andExpect(status().isCreated())
                .andExpect(xpath("/recolte/statut").string("DECLAREE"))
                .andExpect(xpath("/recolte/agriculteurId").string(farmer.getId()))
                .andExpect(xpath("/recolte/vergerNom").string(verger.getNom()));

        assertTrue(notificationRepository.findByDestinataireId(collecte.getId()).stream()
                .anyMatch(n -> "NORMALE".equals(n.getPriorite()) && n.getMessage().contains(verger.getNom())));
    }

    @Test
    void urgentDeclaration_sendsHighPriorityNotification() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Utilisateur collecte = newUser("RESPONSABLE_COLLECTE");
        Verger verger = newVerger(farmer);

        xmlPost("/recoltes", urgente(verger.getId()), tokenFor(farmer))
                .andExpect(status().isCreated())
                .andExpect(xpath("/recolte/type").string("URGENTE"))
                .andExpect(xpath("/recolte/motif").string("PLUIE_ANNONCEE"));

        assertTrue(notificationRepository.findByDestinataireId(collecte.getId()).stream()
                .anyMatch(n -> "HAUTE".equals(n.getPriorite()) && n.getMessage().contains(verger.getNom())));
    }

    @Test
    void pastDate_is422() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Verger verger = newVerger(farmer);
        String yesterday = LocalDate.now().minusDays(1).toString();
        xmlPost("/recoltes", planifiee(verger.getId(), yesterday, "100"), tokenFor(farmer))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/details/detail").string("date passée"));
    }

    @Test
    void negativeOrZeroQuantity_is422() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Verger verger = newVerger(farmer);
        String date = LocalDate.now().plusDays(2).toString();
        xmlPost("/recoltes", planifiee(verger.getId(), date, "-5"), tokenFor(farmer))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/details/detail").string("quantité négative ou nulle"));
        xmlPost("/recoltes", planifiee(verger.getId(), date, "0"), tokenFor(farmer))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void urgentWithoutMotif_is422() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Verger verger = newVerger(farmer);
        String body = "<recolte><vergerId>" + verger.getId()
                + "</vergerId><type>URGENTE</type><quantiteEstimeeKg>50</quantiteEstimeeKg></recolte>";
        xmlPost("/recoltes", body, tokenFor(farmer)).andExpect(status().isUnprocessableEntity());
    }

    @Test
    void secondDeclarationOnSameVerger_is409_withExistingId() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Verger verger = newVerger(farmer);
        String token = tokenFor(farmer);
        String date = LocalDate.now().plusDays(2).toString();

        String firstId = idOf(xmlPost("/recoltes", planifiee(verger.getId(), date, "100"), token)
                .andExpect(status().isCreated()).andReturn());

        xmlPost("/recoltes", urgente(verger.getId()), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("RECOLTE_ACTIVE"))
                .andExpect(xpath("/error/details/detail").string(firstId));
    }

    @Test
    void declaringOnSomeoneElsesVerger_is404() throws Exception {
        Utilisateur owner = newUser("AGRICULTEUR");
        Utilisateur other = newUser("AGRICULTEUR");
        Verger verger = newVerger(owner);
        String date = LocalDate.now().plusDays(2).toString();
        xmlPost("/recoltes", planifiee(verger.getId(), date, "100"), tokenFor(other))
                .andExpect(status().isNotFound());
    }

    @Test
    void archivedXml_isRetrievable_andListIsScopedToTheFarmer() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Utilisateur other = newUser("AGRICULTEUR");
        Verger verger = newVerger(farmer);
        String token = tokenFor(farmer);
        String date = LocalDate.now().plusDays(2).toString();

        String id = idOf(xmlPost("/recoltes", planifiee(verger.getId(), date, "250"), token)
                .andExpect(status().isCreated()).andReturn());

        xmlGet("/recoltes/" + id + "/xml", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/recolte/statut").string("DECLAREE"))
                .andExpect(xpath("/recolte/vergerId").string(verger.getId()));
        xmlGet("/recoltes/" + id + "/xml", tokenFor(other)).andExpect(status().isNotFound());
        xmlGet("/recoltes/unknown/xml", token).andExpect(status().isNotFound());

        xmlGet("/recoltes", token).andExpect(xpath("count(/recoltes/recolte)").number(1.0));
        xmlGet("/recoltes", tokenFor(other)).andExpect(xpath("count(/recoltes/recolte)").number(0.0));
    }
}
