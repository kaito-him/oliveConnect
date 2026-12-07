package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class NotificationApiTest extends AbstractApiTest {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private NotificationService notificationService;

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@notif.tn");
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

    private String firstNotificationId(MvcResult r) throws Exception {
        String xml = r.getResponse().getContentAsString();
        int i = xml.indexOf("id=\"") + 4;
        return xml.substring(i, xml.indexOf('"', i));
    }

    @Test
    void listIsScopedToTheCaller_newestFirst_appChannelOnly() throws Exception {
        Utilisateur a = newUser("RESPONSABLE_COLLECTE");
        Utilisateur b = newUser("AGRICULTEUR");
        notificationService.notifyUser(a.getId(), "Premiere pour A", "NORMALE");
        notificationService.notifyUser(a.getId(), "Seconde pour A", "HAUTE");
        notificationService.notifyUser(b.getId(), "Pour B", "NORMALE");

        // The e-mail copies created by notifyUser (when enabled) must not show up here.
        MvcResult mine = xmlGet("/notifications", tokenFor(a))
                .andExpect(status().isOk())
                .andExpect(xpath("count(/notifications/notification)").number(2.0))
                .andExpect(xpath("count(/notifications/notification[canal!='APP'])").number(0.0))
                .andExpect(xpath("/notifications/notification[1]/message").string("Seconde pour A"))
                .andExpect(xpath("/notifications/notification[1]/priorite").string("HAUTE"))
                .andExpect(xpath("/notifications/notification[2]/message").string("Premiere pour A"))
                .andReturn();
        assertTrue(!mine.getResponse().getContentAsString().contains("Pour B"));

        xmlGet("/notifications", tokenFor(b))
                .andExpect(xpath("count(/notifications/notification)").number(1.0));
    }

    @Test
    void userCannotReadOrMarkAnotherUsersNotification() throws Exception {
        Utilisateur a = newUser("RESPONSABLE_COLLECTE");
        Utilisateur b = newUser("RESPONSABLE_LOGISTIQUE");
        String ta = tokenFor(a);
        String tb = tokenFor(b);
        notificationService.notifyUser(b.getId(), "Secret de B", "NORMALE");

        String idOfB = firstNotificationId(xmlGet("/notifications", tb)
                .andExpect(status().isOk()).andReturn());

        // A cannot mark B's notification (404, not 403: its existence is not revealed)
        xmlPost("/notifications/" + idOfB + "/lue", "", ta).andExpect(status().isNotFound());
        // ... and B's notification is still unread
        xmlGet("/notifications/unread-count", tb).andExpect(xpath("/unread/count").string("1"));
        // A's own view never contains it
        xmlGet("/notifications", ta).andExpect(xpath("count(/notifications/notification)").number(0.0));

        // A's "tout marquer comme lu" does not touch B's notifications
        xmlPost("/notifications/lire-tout", "", ta).andExpect(status().isNoContent());
        xmlGet("/notifications/unread-count", tb).andExpect(xpath("/unread/count").string("1"));

        xmlPost("/notifications/inconnue/lue", "", tb).andExpect(status().isNotFound());
    }

    @Test
    void countersUpdate_whenMarkingOneOrAllAsRead() throws Exception {
        Utilisateur a = newUser("RESPONSABLE_COLLECTE");
        String ta = tokenFor(a);
        xmlGet("/notifications/unread-count", ta).andExpect(xpath("/unread/count").string("0"));

        notificationService.notifyUser(a.getId(), "N1", "NORMALE");
        notificationService.notifyUser(a.getId(), "N2", "HAUTE");
        notificationService.notifyUser(a.getId(), "N3", "NORMALE");
        xmlGet("/notifications/unread-count", ta).andExpect(xpath("/unread/count").string("3"));

        String firstId = firstNotificationId(xmlGet("/notifications?nonLues=true", ta)
                .andExpect(xpath("count(/notifications/notification)").number(3.0)).andReturn());
        xmlPost("/notifications/" + firstId + "/lue", "", ta)
                .andExpect(status().isOk())
                .andExpect(xpath("/notification/lue").string("true"));
        xmlGet("/notifications/unread-count", ta).andExpect(xpath("/unread/count").string("2"));
        // marking twice is harmless
        xmlPost("/notifications/" + firstId + "/lue", "", ta).andExpect(status().isOk());
        xmlGet("/notifications/unread-count", ta).andExpect(xpath("/unread/count").string("2"));

        xmlGet("/notifications?nonLues=true", ta)
                .andExpect(xpath("count(/notifications/notification)").number(2.0));
        xmlGet("/notifications?nonLues=false", ta)
                .andExpect(xpath("count(/notifications/notification)").number(3.0));

        xmlPost("/notifications/lire-tout", "", ta).andExpect(status().isNoContent());
        xmlGet("/notifications/unread-count", ta).andExpect(xpath("/unread/count").string("0"));
        xmlGet("/notifications?nonLues=true", ta)
                .andExpect(xpath("count(/notifications/notification)").number(0.0));
        xmlGet("/notifications", ta)
                .andExpect(xpath("count(/notifications/notification)").number(3.0));
    }

    @Test
    void anonymousIsRejected_andAnyRoleCanUseTheCentre() throws Exception {
        xmlGet("/notifications").andExpect(status().isUnauthorized());
        xmlGet("/notifications/unread-count").andExpect(status().isUnauthorized());
        for (String role : new String[]{"AGRICULTEUR", "CHEF_EQUIPE", "RESPONSABLE_PRESSOIR", "ADMINISTRATEUR"}) {
            xmlGet("/notifications/unread-count", tokenFor(newUser(role))).andExpect(status().isOk());
        }
    }
}
