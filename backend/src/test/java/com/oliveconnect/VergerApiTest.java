package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class VergerApiTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private VarieteRepository varieteRepository;

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@verger.tn");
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

    private Variete newVariete(boolean actif) {
        Variete v = new Variete();
        v.setNom("Var-" + UUID.randomUUID().toString().substring(0, 6));
        v.setActif(actif);
        return varieteRepository.save(v);
    }

    private String vergerXml(String nom, String varieteId, String lat, String lng) {
        return "<verger><nom>" + nom + "</nom><parcelle>P-1</parcelle><varieteId>" + varieteId + "</varieteId>"
                + "<superficieHa>5.5</superficieHa><nombreArbres>300</nombreArbres>"
                + "<latitude>" + lat + "</latitude><longitude>" + lng + "</longitude></verger>";
    }

    private String idOf(MvcResult r) throws Exception {
        String xml = r.getResponse().getContentAsString();
        int i = xml.indexOf("id=\"") + 4;
        return xml.substring(i, xml.indexOf('"', i));
    }

    @Test
    void create_setsServerManagedFields_andIgnoresClientOnes() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Variete variete = newVariete(true);
        String token = tokenFor(farmer);

        String body = "<verger><agriculteurId>hacker</agriculteurId><nom>Mon verger</nom><parcelle>P-1</parcelle>"
                + "<varieteId>" + variete.getId() + "</varieteId><superficieHa>5.5</superficieHa>"
                + "<latitude>34.7</latitude><longitude>10.7</longitude>"
                + "<statut>RECOLTE</statut><maturite>AVANCEE</maturite></verger>";
        xmlPost("/vergers", body, token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/verger/agriculteurId").string(farmer.getId()))
                .andExpect(xpath("/verger/statut").string("A_RECOLTER"))
                .andExpect(xpath("/verger/maturite").string("VERTE"))
                .andExpect(xpath("/verger/varieteNom").string(variete.getNom()));
    }

    @Test
    void list_isolatesFarmers_andStaffSeesAll() throws Exception {
        Utilisateur a = newUser("AGRICULTEUR");
        Utilisateur b = newUser("AGRICULTEUR");
        Utilisateur staff = newUser("RESPONSABLE_COLLECTE");
        Variete variete = newVariete(true);
        String ta = tokenFor(a);
        String tb = tokenFor(b);

        xmlPost("/vergers", vergerXml("Verger A", variete.getId(), "34.7", "10.7"), ta).andExpect(status().isCreated());

        xmlGet("/vergers", ta).andExpect(status().isOk())
                .andExpect(xpath("count(/vergers/verger)").number(1.0));
        xmlGet("/vergers", tb).andExpect(status().isOk())
                .andExpect(xpath("count(/vergers/verger)").number(0.0));
        MvcResult all = xmlGet("/vergers", tokenFor(staff)).andExpect(status().isOk()).andReturn();
        assertTrue(all.getResponse().getContentAsString().contains("Verger A"));
    }

    @Test
    void invalidCoordinates_areRejectedWith422() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Variete variete = newVariete(true);
        String token = tokenFor(farmer);
        xmlPost("/vergers", vergerXml("Mauvais", variete.getId(), "95.0", "10.7"), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/vergers", vergerXml("Mauvais2", variete.getId(), "34.7", "200"), token)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void inactiveVariety_is422_andDuplicateName_is409() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        Variete inactive = newVariete(false);
        Variete active = newVariete(true);
        String token = tokenFor(farmer);
        xmlPost("/vergers", vergerXml("V1", inactive.getId(), "34.7", "10.7"), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/vergers", vergerXml("Doublon", active.getId(), "34.7", "10.7"), token)
                .andExpect(status().isCreated());
        xmlPost("/vergers", vergerXml("Doublon", active.getId(), "34.7", "10.7"), token)
                .andExpect(status().isConflict());
    }

    @Test
    void otherFarmerPut_is404_ownerPutWorks() throws Exception {
        Utilisateur a = newUser("AGRICULTEUR");
        Utilisateur b = newUser("AGRICULTEUR");
        Variete variete = newVariete(true);
        String ta = tokenFor(a);
        String tb = tokenFor(b);

        String id = idOf(xmlPost("/vergers", vergerXml("Original", variete.getId(), "34.7", "10.7"), ta)
                .andExpect(status().isCreated()).andReturn());

        xmlPut("/vergers/" + id, vergerXml("Vole", variete.getId(), "34.7", "10.7"), tb)
                .andExpect(status().isNotFound());
        xmlGet("/vergers/" + id, tb).andExpect(status().isNotFound());
        xmlPut("/vergers/" + id, vergerXml("Renomme", variete.getId(), "34.8", "10.8"), ta)
                .andExpect(status().isOk())
                .andExpect(xpath("/verger/nom").string("Renomme"));
    }

    @Test
    void onlyFarmersCanCreate_andVarietesRequireAuth() throws Exception {
        Utilisateur staff = newUser("RESPONSABLE_COLLECTE");
        Variete variete = newVariete(true);
        xmlPost("/vergers", vergerXml("X", variete.getId(), "34.7", "10.7"), tokenFor(staff))
                .andExpect(status().isForbidden());
        xmlGet("/varietes").andExpect(status().isUnauthorized());
        xmlGet("/varietes", tokenFor(staff)).andExpect(status().isOk());
    }
}
