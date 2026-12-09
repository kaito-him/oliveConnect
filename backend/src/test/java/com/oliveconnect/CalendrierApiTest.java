package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.*;
import com.oliveconnect.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class CalendrierApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private TourneeRepository tourneeRepository;
    @Autowired private ReservationRepository reservationRepository;
    @Autowired private OuvrierRepository ouvrierRepository;
    @Autowired private TracteurRepository tracteurRepository;
    @Autowired private BenneRepository benneRepository;

    private Utilisateur staff;
    private String staffToken;
    private OuvrierSaisonnier ouvrier;
    private Tracteur tracteur;

    @BeforeEach
    void setUp() {
        staff = newUser("RESPONSABLE_COLLECTE");
        staffToken = token(staff.getId());

        ouvrier = newOuvrier("Ahmed Ben Ali");
        tracteur = newTracteur("TUN-1234");
    }

    // ── Reservations appear in calendar ───────────────────────────────────────

    @Test
    void calendrier_showsReservations() throws Exception {
        String date = LocalDate.now().toString();
        Tournee t = newTournee(date, "MATIN");
        Reservation r = newReservation("OUVRIER", ouvrier.getId(), t.getId(), date, "MATIN");

        xmlGet("/calendrier?debut=" + date + "&fin=" + date, staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/calendrier/cases/case[tourneeId='" + t.getId() + "']").exists())
            .andExpect(xpath("/calendrier/cases/case/ressourceType").string("OUVRIER"))
            .andExpect(xpath("/calendrier/cases/case/ressourceId").string(ouvrier.getId()));
    }

    // ── Cancelled tournée does not appear ─────────────────────────────────────

    @Test
    void calendrier_excludesCancelledTournees() throws Exception {
        String date = LocalDate.now().toString();
        Tournee t = newTournee(date, "MATIN");
        t.setStatut("ANNULEE");
        tourneeRepository.save(t);
        newReservation("OUVRIER", ouvrier.getId(), t.getId(), date, "MATIN");

        xmlGet("/calendrier?debut=" + date + "&fin=" + date, staffToken)
            .andExpect(status().isOk())
            .andExpect(xpath("/calendrier/cases/case").nodeCount(0));
    }

    // ── Period > 62 days → 422 ────────────────────────────────────────────────

    @Test
    void calendrier_periodTooLong_returns422() throws Exception {
        String debut = LocalDate.now().toString();
        String fin = LocalDate.now().plusDays(63).toString();

        xmlGet("/calendrier?debut=" + debut + "&fin=" + fin, staffToken)
            .andExpect(status().isUnprocessableEntity())
            .andExpect(xpath("/error/code").string("PERIOD_TOO_LONG"));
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

    private OuvrierSaisonnier newOuvrier(String nom) {
        OuvrierSaisonnier o = new OuvrierSaisonnier();
        o.setNom(nom);
        o.setTelephone("0612345678");
        o.setDisponible(true);
        ouvrierRepository.save(o);
        return o;
    }

    private Tracteur newTracteur(String immatriculation) {
        Tracteur t = new Tracteur();
        t.setImmatriculation(immatriculation);
        t.setEtat("BON");
        t.setDisponible(true);
        tracteurRepository.save(t);
        return t;
    }

    private Tournee newTournee(String date, String creneau) {
        Tournee t = new Tournee();
        t.setDate(date);
        t.setCreneau(creneau);
        t.setStatut("PLANIFIEE");
        t.setChefEquipeId(staff.getId());
        t.setPressoirId("pressoir-1"); // Required field
        t.setDateCreation(Dates.nowIso());
        t.setCreeParId(staff.getId());
        tourneeRepository.save(t);
        return t;
    }

    private Reservation newReservation(String type, String ressourceId, String tourneeId, String date, String creneau) {
        Reservation r = new Reservation(type, ressourceId, tourneeId, date, creneau);
        reservationRepository.save(r);
        return r;
    }
}
