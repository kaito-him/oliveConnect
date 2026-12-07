package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class RessourceApiTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    private String tokenFor(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@ressource.tn");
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

    private static String unique(String prefix) {
        return prefix + UUID.randomUUID().toString().substring(0, 6);
    }

    private static String ouvrierXml(String nom, String telephone, boolean disponible) {
        return "<ouvrierSaisonnier><nom>" + nom + "</nom><telephone>" + telephone + "</telephone>"
                + "<disponible>" + disponible + "</disponible></ouvrierSaisonnier>";
    }

    private static String tracteurXml(String immatriculation, String etat, boolean disponible) {
        return "<tracteur><immatriculation>" + immatriculation + "</immatriculation>"
                + "<etat>" + etat + "</etat><disponible>" + disponible + "</disponible></tracteur>";
    }

    private static String benneXml(String code, int capaciteKg, String etat, boolean disponible) {
        return "<benne><code>" + code + "</code><capaciteKg>" + capaciteKg + "</capaciteKg>"
                + "<etat>" + etat + "</etat><disponible>" + disponible + "</disponible></benne>";
    }

    private String idOf(MvcResult r) throws Exception {
        String xml = r.getResponse().getContentAsString();
        int i = xml.indexOf("id=\"") + 4;
        return xml.substring(i, xml.indexOf('"', i));
    }

    @Test
    void ouvrier_createListUpdate() throws Exception {
        String token = tokenFor("RESPONSABLE_LOGISTIQUE");
        String nom = unique("Ouvrier ");

        String id = idOf(xmlPost("/ressources/ouvriers", ouvrierXml(nom, "20123456", true), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/ouvrierSaisonnier/nom").string(nom))
                .andExpect(xpath("/ouvrierSaisonnier/disponible").string("true"))
                .andReturn());

        xmlGet("/ressources/ouvriers", token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/ouvriers/ouvrierSaisonnier[nom='" + nom + "'])").number(1.0));

        xmlPut("/ressources/ouvriers/" + id, ouvrierXml(nom + " B", "20123456", false), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/ouvrierSaisonnier/nom").string(nom + " B"))
                .andExpect(xpath("/ouvrierSaisonnier/disponible").string("false"));

        xmlPut("/ressources/ouvriers/inconnu", ouvrierXml(nom, "20123456", true), token)
                .andExpect(status().isNotFound());
    }

    @Test
    void tracteur_createListUpdate_andDuplicatePlateIs409() throws Exception {
        String token = tokenFor("ADMINISTRATEUR");
        String plate = unique("TR-");

        String id = idOf(xmlPost("/ressources/tracteurs", tracteurXml(plate, "BON", true), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/tracteur/immatriculation").string(plate))
                .andExpect(xpath("/tracteur/etat").string("BON"))
                .andReturn());

        xmlGet("/ressources/tracteurs", token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/tracteurs/tracteur[immatriculation='" + plate + "'])").number(1.0));

        // Same plate, different case → 409 with a French message
        xmlPost("/ressources/tracteurs", tracteurXml(plate.toLowerCase(), "BON", true), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("TRACTEUR_DUPLICATE"))
                .andExpect(xpath("/error/message").string("Un tracteur avec cette immatriculation existe déjà"));

        xmlPut("/ressources/tracteurs/" + id, tracteurXml(plate, "EN_MAINTENANCE", false), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tracteur/etat").string("EN_MAINTENANCE"))
                .andExpect(xpath("/tracteur/disponible").string("false"));

        // Renaming another tractor onto this plate is a conflict too
        String other = idOf(xmlPost("/ressources/tracteurs", tracteurXml(unique("TR-"), "BON", true), token)
                .andExpect(status().isCreated()).andReturn());
        xmlPut("/ressources/tracteurs/" + other, tracteurXml(plate, "BON", true), token)
                .andExpect(status().isConflict());
    }

    @Test
    void benne_createListUpdate_andDuplicateCodeIs409() throws Exception {
        String token = tokenFor("RESPONSABLE_LOGISTIQUE");
        String code = unique("B-");

        String id = idOf(xmlPost("/ressources/bennes", benneXml(code, 900, "BON", true), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/benne/code").string(code))
                .andExpect(xpath("/benne/capaciteKg").string("900"))
                .andReturn());

        xmlGet("/ressources/bennes", token)
                .andExpect(status().isOk())
                .andExpect(xpath("count(/bennes/benne[code='" + code + "'])").number(1.0));

        xmlPost("/ressources/bennes", benneXml(code, 1000, "BON", true), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("BENNE_DUPLICATE"))
                .andExpect(xpath("/error/message").string("Une benne avec ce code existe déjà"));

        xmlPut("/ressources/bennes/" + id, benneXml(code, 1500, "BON", true), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/benne/capaciteKg").string("1500"));
    }

    @Test
    void invalidValues_areRejectedWith422() throws Exception {
        String token = tokenFor("RESPONSABLE_LOGISTIQUE");
        // capacity outside 100..5000
        xmlPost("/ressources/bennes", benneXml(unique("B-"), 99, "BON", true), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/ressources/bennes", benneXml(unique("B-"), 5001, "BON", true), token)
                .andExpect(status().isUnprocessableEntity());
        // unknown etat (enum validated by the XSD)
        xmlPost("/ressources/bennes", benneXml(unique("B-"), 800, "CASSEE", true), token)
                .andExpect(status().isUnprocessableEntity());
        // plate too short / forbidden character
        xmlPost("/ressources/tracteurs", tracteurXml("A", "BON", true), token)
                .andExpect(status().isUnprocessableEntity());
        xmlPost("/ressources/tracteurs", tracteurXml("AB_123", "BON", true), token)
                .andExpect(status().isUnprocessableEntity());
        // blank name passes the XSD but not the business rule
        xmlPost("/ressources/ouvriers", ouvrierXml("   ", "20123456", true), token)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void deactivateAndActivate_allThreeTypes() throws Exception {
        String token = tokenFor("RESPONSABLE_LOGISTIQUE");

        String ouvrierId = idOf(xmlPost("/ressources/ouvriers", ouvrierXml(unique("O "), "20123456", true), token)
                .andExpect(status().isCreated()).andReturn());
        xmlPost("/ressources/ouvriers/" + ouvrierId + "/desactiver", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/ouvrierSaisonnier/disponible").string("false"));
        xmlPost("/ressources/ouvriers/" + ouvrierId + "/activer", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/ouvrierSaisonnier/disponible").string("true"));

        String tracteurId = idOf(xmlPost("/ressources/tracteurs", tracteurXml(unique("TR-"), "EN_MAINTENANCE", true), token)
                .andExpect(status().isCreated()).andReturn());
        xmlPost("/ressources/tracteurs/" + tracteurId + "/desactiver", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tracteur/disponible").string("false"))
                .andExpect(xpath("/tracteur/etat").string("HORS_SERVICE"));
        xmlPost("/ressources/tracteurs/" + tracteurId + "/activer", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tracteur/disponible").string("true"))
                .andExpect(xpath("/tracteur/etat").string("BON"));

        String benneId = idOf(xmlPost("/ressources/bennes", benneXml(unique("B-"), 800, "BON", true), token)
                .andExpect(status().isCreated()).andReturn());
        xmlPost("/ressources/bennes/" + benneId + "/desactiver", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/benne/disponible").string("false"))
                .andExpect(xpath("/benne/etat").string("HORS_SERVICE"));
        xmlPost("/ressources/bennes/" + benneId + "/activer", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/benne/etat").string("BON"));

        xmlPost("/ressources/bennes/inconnu/desactiver", "", token).andExpect(status().isNotFound());
        xmlPost("/ressources/camions/" + benneId + "/desactiver", "", token).andExpect(status().isNotFound());
    }

    @Test
    void collecteRoleCanRead_butNotWrite() throws Exception {
        String logistique = tokenFor("RESPONSABLE_LOGISTIQUE");
        String collecte = tokenFor("RESPONSABLE_COLLECTE");
        String code = unique("B-");
        String benneId = idOf(xmlPost("/ressources/bennes", benneXml(code, 800, "BON", true), logistique)
                .andExpect(status().isCreated()).andReturn());

        xmlGet("/ressources/ouvriers", collecte).andExpect(status().isOk());
        xmlGet("/ressources/tracteurs", collecte).andExpect(status().isOk());
        xmlGet("/ressources/bennes", collecte).andExpect(status().isOk())
                .andExpect(xpath("count(/bennes/benne[code='" + code + "'])").number(1.0));

        xmlPost("/ressources/ouvriers", ouvrierXml("Interdit", "20123456", true), collecte)
                .andExpect(status().isForbidden());
        xmlPost("/ressources/tracteurs", tracteurXml(unique("TR-"), "BON", true), collecte)
                .andExpect(status().isForbidden());
        xmlPost("/ressources/bennes", benneXml(unique("B-"), 800, "BON", true), collecte)
                .andExpect(status().isForbidden());
        xmlPut("/ressources/bennes/" + benneId, benneXml(code, 900, "BON", true), collecte)
                .andExpect(status().isForbidden());
        xmlPost("/ressources/bennes/" + benneId + "/desactiver", "", collecte)
                .andExpect(status().isForbidden());
    }

    @Test
    void farmersAndAnonymous_areDenied() throws Exception {
        xmlGet("/ressources/bennes").andExpect(status().isUnauthorized());
        xmlGet("/ressources/bennes", tokenFor("AGRICULTEUR")).andExpect(status().isForbidden());
    }
}
