package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.hamcrest.Matchers.lessThan;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class CarteApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private RecolteRepository recolteRepository;

    private Utilisateur farmer;
    private Utilisateur otherFarmer;
    private Utilisateur staff;
    private String farmerToken;
    private String staffToken;
    private Variete variete;
    private Verger farmerVerger;
    private Verger otherVerger;

    @BeforeEach
    void setUp() {
        farmer = newUser("AGRICULTEUR");
        otherFarmer = newUser("AGRICULTEUR");
        staff = newUser("RESPONSABLE_COLLECTE");

        farmerToken = token(farmer.getId());
        staffToken = token(staff.getId());

        variete = newVariete("Picholine");
        farmerVerger = newVerger(farmer, variete, 36.123456, 10.654321);
        otherVerger = newVerger(otherFarmer, variete, 36.987654, 10.123456);
    }

    // ── Public view: no authentication, rounded coordinates ──────────────────

    @Test
    void publicCarte_noAuth_roundedCoordinates() throws Exception {
        xmlGet("/public/carte")
            .andExpect(status().isOk())
            .andExpect(xpath("/cartePublic/vergers/verger").nodeCount(2))
            .andExpect(xpath("/cartePublic/vergers/verger[@id='" + farmerVerger.getId() + "']/latitude").number(36.12))
            .andExpect(xpath("/cartePublic/vergers/verger[@id='" + farmerVerger.getId() + "']/longitude").number(10.65))
            .andExpect(xpath("/cartePublic/vergers/verger[@id='" + farmerVerger.getId() + "']/varieteNom").string("Picholine"))
            .andExpect(xpath("/cartePublic/vergers/verger[@id='" + farmerVerger.getId() + "']/nom").doesNotExist())
            .andExpect(xpath("/cartePublic/vergers/verger[@id='" + farmerVerger.getId() + "']/agriculteurNom").doesNotExist());
    }

    // ── Public view: no owner data exposed ────────────────────────────────────

    @Test
    void publicCarte_noOwnerData() throws Exception {
        xmlGet("/public/carte")
            .andExpect(status().isOk())
            .andExpect(xpath("/cartePublic/vergers/verger/nom").doesNotExist())
            .andExpect(xpath("/cartePublic/vergers/verger/parcelle").doesNotExist())
            .andExpect(xpath("/cartePublic/vergers/verger/agriculteurNom").doesNotExist());
    }

    // ── Farmer: sees detail for own vergers only ──────────────────────────────

    @Test
    void detailCarte_farmer_ownsOnly() throws Exception {
        xmlGet("/carte", farmerToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/nom").string(farmerVerger.getNom()))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/propre").booleanValue(true))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/latitude").number(farmerVerger.getLatitude()))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + otherVerger.getId() + "']/nom").doesNotExist())
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + otherVerger.getId() + "']/propre").booleanValue(false))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + otherVerger.getId() + "']/latitude").number(lessThan(37.0)));
    }

    // ── Staff: sees all with detail ───────────────────────────────────────────

    @Test
    void detailCarte_staff_seesAll() throws Exception {
        xmlGet("/carte", staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/nom").string(farmerVerger.getNom()))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/agriculteurNom").exists())
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + otherVerger.getId() + "']/nom").string(otherVerger.getNom()))
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + otherVerger.getId() + "']/agriculteurNom").exists());
    }

    // ── statutRecolte derives from latest non-cancelled recolte ───────────────

    @Test
    void detailCarte_statutRecolte_derivedCorrectly() throws Exception {
        Recolte r = new Recolte();
        r.setVergerId(farmerVerger.getId());
        r.setAgriculteurId(farmer.getId());
        r.setType("PLANIFIEE");
        r.setQuantiteEstimeeKg(500);
        r.setStatut("VALIDEE");
        r.setDateDeclaration(Dates.nowIso());
        recolteRepository.save(r);

        xmlGet("/carte", staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/carteDetail/vergers/verger[@id='" + farmerVerger.getId() + "']/statutRecolte").string("EN_ATTENTE"));
    }

    // ── Helper methods ────────────────────────────────────────────────────────

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setNom("Nom");
        u.setPrenom("Prenom");
        u.setEmail("user" + System.nanoTime() + "@example.com");
        u.setTelephone("0612345678");
        u.setRole(role);
        u.setStatut("ACTIF");
        u.setMotDePasseHash(PasswordHasher.hash("Pass1234!"));
        u.setDateCreation(Dates.nowIso());
        utilisateurRepository.save(u);
        return u;
    }

    private Variete newVariete(String nom) {
        Variete v = varieteRepository.findAll().stream()
            .filter(var -> nom.equals(var.getNom()))
            .findFirst()
            .orElse(null);
        
        if (v != null) return v;
        
        v = new Variete();
        v.setNom(nom);
        v.setActif(true);
        varieteRepository.save(v);
        return v;
    }

    private Verger newVerger(Utilisateur owner, Variete variete, double lat, double lon) {
        Verger v = new Verger();
        v.setAgriculteurId(owner.getId());
        v.setNom("Verger " + System.nanoTime());
        v.setParcelle("P" + System.nanoTime());
        v.setVarieteId(variete.getId());
        v.setSuperficieHa(2.5);
        v.setLatitude(lat);
        v.setLongitude(lon);
        v.setStatut("A_RECOLTER");
        v.setMaturite("OPTIMALE");
        vergerRepository.save(v);
        return v;
    }
}
