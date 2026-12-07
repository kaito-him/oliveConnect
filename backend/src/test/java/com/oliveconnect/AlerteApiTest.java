package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Alerte;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.TypeAlerte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.AlerteRepository;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.TypeAlerteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class AlerteApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private TypeAlerteRepository typeAlerteRepository;
    @Autowired private AlerteRepository alerteRepository;
    @Autowired private NotificationRepository notificationRepository;

    private Utilisateur farmer;
    private Utilisateur otherFarmer;
    private Utilisateur collecte;
    private String farmerToken;
    private String otherToken;
    private String collecteToken;
    private Verger verger;
    private TypeAlerte typeActif;

    @BeforeEach
    void setUp() {
        farmer = newUser("AGRICULTEUR");
        otherFarmer = newUser("AGRICULTEUR");
        collecte = newUser("RESPONSABLE_COLLECTE");

        farmerToken = tokenFor(farmer);
        otherToken = tokenFor(otherFarmer);
        collecteToken = tokenFor(collecte);

        verger = newVerger(farmer);
        typeActif = seedType("MATURITE_OPTIMALE", "Maturité optimale");
    }

    // ── Happy path: valid alert ───────────────────────────────────────────────

    @Test
    void signaler_valid_returns201() throws Exception {
        String body = alertXml(verger.getId(), typeActif.getCode(), "Description détaillée de l'alerte.", 34.74, 10.76);
        xmlPost("/alertes", body, farmerToken)
                .andExpect(status().isCreated())
                .andExpect(xpath("/alerte/@id").exists())
                .andExpect(xpath("/alerte/statut").string("NOUVELLE"))
                .andExpect(xpath("/alerte/typeCode").string("MATURITE_OPTIMALE"))
                .andExpect(xpath("/alerte/vergerNom").string(verger.getNom()));
    }

    // ── Collecte notified ─────────────────────────────────────────────────────

    @Test
    void signaler_notifiesCollecte() throws Exception {
        int before = notificationsFor(collecte.getId());
        String body = alertXml(verger.getId(), typeActif.getCode(), "Description assez longue pour être valide.", 34.74, 10.76);
        xmlPost("/alertes", body, farmerToken).andExpect(status().isCreated());
        int after = notificationsFor(collecte.getId());
        assertFalse(after <= before, "Le responsable de collecte doit recevoir une notification");
    }

    // ── Unknown typeCode 422 ──────────────────────────────────────────────────

    @Test
    void signaler_unknownType_returns422() throws Exception {
        String body = alertXml(verger.getId(), "CODE_INCONNU", "Description suffisamment longue.", 34.74, 10.76);
        xmlPost("/alertes", body, farmerToken)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("VALIDATION_ERROR"));
    }

    // ── Missing position 422 ──────────────────────────────────────────────────

    @Test
    void signaler_invalidPosition_returns422() throws Exception {
        // latitude 999 is out of range; XSD allows decimal so we test service validation
        String body = "<alerte>"
                + "<vergerId>" + verger.getId() + "</vergerId>"
                + "<typeCode>" + typeActif.getCode() + "</typeCode>"
                + "<description>Description suffisamment longue.</description>"
                + "<latitude>999</latitude>"
                + "<longitude>10.76</longitude>"
                + "</alerte>";
        xmlPost("/alertes", body, farmerToken)
                .andExpect(status().isUnprocessableEntity());
    }

    // ── Other farmer's verger 404 ─────────────────────────────────────────────

    @Test
    void signaler_otherFarmersVerger_returns404() throws Exception {
        String body = alertXml(verger.getId(), typeActif.getCode(), "Description suffisamment longue.", 34.74, 10.76);
        xmlPost("/alertes", body, otherToken)
                .andExpect(status().isNotFound());
    }

    // ── XML archive retrievable ───────────────────────────────────────────────

    @Test
    void xml_retrievable_after_creation() throws Exception {
        String body = alertXml(verger.getId(), typeActif.getCode(), "Description détaillée de l'alerte enregistrée.", 34.74, 10.76);
        var result = xmlPost("/alertes", body, farmerToken)
                .andExpect(status().isCreated())
                .andReturn();
        String xml = result.getResponse().getContentAsString();
        // extract id from response
        int start = xml.indexOf("id=\"") + 4;
        int end = xml.indexOf("\"", start);
        String id = xml.substring(start, end);

        xmlGet("/alertes/" + id + "/xml", farmerToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/alerte/@id").string(id));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String alertXml(String vergerId, String typeCode, String description, double lat, double lng) {
        return "<alerte>"
                + "<vergerId>" + vergerId + "</vergerId>"
                + "<typeCode>" + typeCode + "</typeCode>"
                + "<description>" + description + "</description>"
                + "<latitude>" + lat + "</latitude>"
                + "<longitude>" + lng + "</longitude>"
                + "</alerte>";
    }

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@alerte.tn");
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
        v.setNom("Verger-" + UUID.randomUUID().toString().substring(0, 6));
        v.setParcelle("P-01");
        v.setVarieteId(variete.getId());
        v.setSuperficieHa(5.0);
        v.setLatitude(34.74);
        v.setLongitude(10.76);
        v.setStatut("A_RECOLTER");
        v.setMaturite("VERTE");
        return vergerRepository.save(v);
    }

    private TypeAlerte seedType(String code, String libelle) {
        return typeAlerteRepository.findByCode(code).orElseGet(() -> {
            TypeAlerte t = new TypeAlerte();
            t.setCode(code);
            t.setLibelle(libelle);
            t.setActif(true);
            return typeAlerteRepository.save(t);
        });
    }

    private int notificationsFor(String userId) {
        return (int) notificationRepository.findAll().stream()
                .filter(n -> userId.equals(n.getDestinataireId()))
                .count();
    }
}
