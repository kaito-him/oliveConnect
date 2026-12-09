package com.oliveconnect;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.service.PressoirService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class PressoirApiTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PressoirRepository pressoirRepository;

    @Autowired
    private PressoirService pressoirService;

    private String tokenFor(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@pressoir.tn");
        u.setNom("Nom");
        u.setPrenom("Prenom");
        u.setTelephone("00000000");
        u.setRole(role);
        u.setStatut("ACTIF");
        u.setMotDePasseHash(PasswordHasher.hash("Passw0rd!"));
        u.setDateCreation(Dates.nowIso());
        utilisateurRepository.save(u);

        Session s = new Session();
        s.setId(UUID.randomUUID().toString());
        s.setUtilisateurId(u.getId());
        s.setExpiresAt(Dates.plusHoursIso(Dates.nowIso(), 8));
        sessionRepository.save(s);
        return s.getId();
    }

    private Pressoir newPressoir(int capaciteParDefautKg) {
        Pressoir p = new Pressoir();
        p.setNom("Pressoir " + UUID.randomUUID().toString().substring(0, 6));
        p.setLatitude(34.75);
        p.setLongitude(10.74);
        p.setCapaciteParDefautKg(capaciteParDefautKg);
        return pressoirRepository.save(p);
    }

    private static String inDays(int days) {
        return LocalDate.parse(Dates.todayIso()).plusDays(days).toString();
    }

    private static String pressoirXml(String nom, String capacite) {
        return "<pressoir><nom>" + nom + "</nom><latitude>34.75</latitude><longitude>10.74</longitude>"
                + "<capaciteParDefautKg>" + capacite + "</capaciteParDefautKg></pressoir>";
    }

    private static String capaciteXml(int kg) {
        return "<capacite><kg>" + kg + "</kg></capacite>";
    }

    private String idOf(MvcResult r) throws Exception {
        String xml = r.getResponse().getContentAsString();
        int i = xml.indexOf("id=\"") + 4;
        return xml.substring(i, xml.indexOf('"', i));
    }

    @Test
    void capaciteLe_overrideReplacesDefault_andRemovalRestoresIt() {
        Pressoir p = newPressoir(5000);
        String demain = inDays(1);

        assertThat(pressoirService.capaciteLe(p.getId(), demain)).isEqualTo(5000);

        pressoirService.setCapacite(p.getId(), demain, 1200);
        assertThat(pressoirService.capaciteLe(p.getId(), demain)).isEqualTo(1200);
        assertThat(pressoirService.capaciteLe(p.getId(), inDays(2))).isEqualTo(5000);

        // replacing keeps a single override per date
        pressoirService.setCapacite(p.getId(), demain, 0);
        assertThat(pressoirService.capaciteLe(p.getId(), demain)).isZero();
        assertThat(pressoirRepository.findById(p.getId()).orElseThrow().getCapacites()).hasSize(1);

        pressoirService.removeCapacite(p.getId(), demain);
        assertThat(pressoirService.capaciteLe(p.getId(), demain)).isEqualTo(5000);
    }

    @Test
    void capaciteLe_unknownPressoirIs404() {
        assertThatThrownBy(() -> pressoirService.capaciteLe("inconnu", inDays(1)))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void responsablePressoir_createsAndUpdatesPressoir() throws Exception {
        String token = tokenFor("RESPONSABLE_PRESSOIR");
        String nom = "Pressoir " + UUID.randomUUID().toString().substring(0, 6);

        String id = idOf(xmlPost("/pressoirs", pressoirXml(nom, "4000"), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/pressoir/nom").string(nom))
                .andExpect(xpath("/pressoir/capaciteEffectiveAujourdhui").string("4000"))
                .andExpect(xpath("count(/pressoir/prochains14Jours/jour)").number(14.0))
                .andReturn());

        xmlPost("/pressoirs", pressoirXml(nom, "4000"), token).andExpect(status().isConflict());
        xmlPost("/pressoirs", pressoirXml(nom + "x", "0"), token).andExpect(status().isUnprocessableEntity());

        xmlPut("/pressoirs/" + id, pressoirXml(nom, "6500"), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/pressoir/capaciteParDefautKg").string("6500"))
                .andExpect(xpath("/pressoir/capaciteEffectiveAujourdhui").string("6500"));

        xmlGet("/pressoirs/" + id, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/pressoir/capaciteParDefautKg").string("6500"));
        xmlGet("/pressoirs", token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/pressoirs/pressoir[nom='" + nom + "'])").number(1.0));
    }

    @Test
    void overrideForTomorrow_isReflectedIn14Days_andRemovalRestoresDefault() throws Exception {
        String token = tokenFor("RESPONSABLE_PRESSOIR");
        Pressoir p = newPressoir(5000);
        String demain = inDays(1);

        // jour[1] is tomorrow (jour[1] = today + 1)
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + demain, capaciteXml(0), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/pressoir/capacites/capacite[date='" + demain + "']/kg").string("0"))
                .andExpect(xpath("/pressoir/prochains14Jours/jour[date='" + demain + "']/kg").string("0"))
                .andExpect(xpath("/pressoir/prochains14Jours/jour[date='" + inDays(2) + "']/kg").string("5000"));

        // replace the override
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + demain, capaciteXml(2500), token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/pressoir/capacites/capacite)").number(1.0))
                .andExpect(xpath("/pressoir/prochains14Jours/jour[date='" + demain + "']/kg").string("2500"));

        xmlDelete("/pressoirs/" + p.getId() + "/capacites/" + demain, token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/pressoir/capacites/capacite)").number(0.0))
                .andExpect(xpath("/pressoir/prochains14Jours/jour[date='" + demain + "']/kg").string("5000"));

        xmlDelete("/pressoirs/" + p.getId() + "/capacites/" + demain, token)
                .andExpect(status().isNotFound());
    }

    @Test
    void overrideOutsideTheAllowedWindow_is422() throws Exception {
        String token = tokenFor("ADMINISTRATEUR");
        Pressoir p = newPressoir(5000);

        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(-1), capaciteXml(100), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(121), capaciteXml(100), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPut("/pressoirs/" + p.getId() + "/capacites/pas-une-date", capaciteXml(100), token)
                .andExpect(status().isUnprocessableEntity());
        // negative kg is rejected by the XSD
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(1), capaciteXml(-5), token)
                .andExpect(status().isUnprocessableEntity());

        // today and today + 120 are the inclusive bounds
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(0), capaciteXml(100), token)
                .andExpect(status().isOk());
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(120), capaciteXml(100), token)
                .andExpect(status().isOk());
        xmlPut("/pressoirs/inconnu/capacites/" + inDays(1), capaciteXml(100), token)
                .andExpect(status().isNotFound());
    }

    @Test
    void farmerIsDenied_andOtherStaffCanOnlyRead() throws Exception {
        Pressoir p = newPressoir(5000);
        String farmer = tokenFor("AGRICULTEUR");
        String collecte = tokenFor("RESPONSABLE_COLLECTE");

        xmlGet("/pressoirs").andExpect(status().isUnauthorized());
        xmlGet("/pressoirs", farmer).andExpect(status().isForbidden());
        xmlGet("/pressoirs/" + p.getId(), farmer).andExpect(status().isForbidden());
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(1), capaciteXml(100), farmer)
                .andExpect(status().isForbidden());
        xmlPost("/pressoirs", pressoirXml("Interdit", "5000"), farmer).andExpect(status().isForbidden());

        xmlGet("/pressoirs", collecte).andExpect(status().isOk());
        xmlPut("/pressoirs/" + p.getId() + "/capacites/" + inDays(1), capaciteXml(100), collecte)
                .andExpect(status().isForbidden());
        xmlDelete("/pressoirs/" + p.getId() + "/capacites/" + inDays(1), collecte)
                .andExpect(status().isForbidden());
    }
}
