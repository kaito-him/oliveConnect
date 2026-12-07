package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.MeteoReleve;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.MeteoReleveRepository;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.ReservationRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.xml.XmlStore;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class TourneeApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private RecolteRepository recolteRepository;
    @Autowired private OuvrierRepository ouvrierRepository;
    @Autowired private TracteurRepository tracteurRepository;
    @Autowired private BenneRepository benneRepository;
    @Autowired private PressoirRepository pressoirRepository;
    @Autowired private ReservationRepository reservationRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private MeteoReleveRepository meteoReleveRepository;
    @Autowired private XmlStore store;

    /** Each test books its own far-away day, so the tests cannot interfere through shared resources. */
    private static int dayOffset = 20;

    private static synchronized String nextDate() {
        dayOffset += 15;
        return LocalDate.now().plusDays(dayOffset).toString();
    }

    // ── Fixtures ─────────────────────────────────────────────────────────────

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@tournee.tn");
        u.setNom("Nom" + UUID.randomUUID().toString().substring(0, 4));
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

    private OuvrierSaisonnier newOuvrier() {
        OuvrierSaisonnier o = new OuvrierSaisonnier();
        o.setNom("Ouvrier " + UUID.randomUUID().toString().substring(0, 6));
        o.setTelephone("20000000");
        o.setDisponible(true);
        return ouvrierRepository.save(o);
    }

    private Tracteur newTracteur() {
        Tracteur t = new Tracteur();
        t.setImmatriculation("TR-" + UUID.randomUUID().toString().substring(0, 6));
        t.setEtat("BON");
        t.setDisponible(true);
        return tracteurRepository.save(t);
    }

    private Benne newBenne(int capaciteKg) {
        Benne b = new Benne();
        b.setCode("BN-" + UUID.randomUUID().toString().substring(0, 6));
        b.setCapaciteKg(capaciteKg);
        b.setEtat("BON");
        b.setDisponible(true);
        return benneRepository.save(b);
    }

    private Pressoir newPressoir(int capaciteKg) {
        Pressoir p = new Pressoir();
        p.setNom("Pressoir " + UUID.randomUUID().toString().substring(0, 6));
        p.setLatitude(34.7);
        p.setLongitude(10.7);
        p.setCapaciteParDefautKg(capaciteKg);
        return pressoirRepository.save(p);
    }

    private Recolte newRecolte(Utilisateur farmer, String type, String statut, String maturite,
                               double lat, double lon, double kg) {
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
        v.setLatitude(lat);
        v.setLongitude(lon);
        v.setStatut("A_RECOLTER");
        v.setMaturite(maturite);
        vergerRepository.save(v);

        Recolte r = new Recolte();
        r.setVergerId(v.getId());
        r.setAgriculteurId(farmer.getId());
        r.setType(type);
        if ("PLANIFIEE".equals(type)) r.setDateSouhaitee("2030-01-15"); else r.setMotif("AUTRE");
        r.setQuantiteEstimeeKg(kg);
        r.setStatut(statut);
        r.setDateDeclaration("2026-11-01T08:00:00");
        return recolteRepository.save(r);
    }

    private Recolte validee(Utilisateur farmer, double kg) {
        return newRecolte(farmer, "PLANIFIEE", "VALIDEE", "OPTIMALE", 34.75, 10.76, kg);
    }

    /** A complete set of resources able to carry {@code kg}. */
    private static class Kit {
        Utilisateur chef;
        OuvrierSaisonnier ouvrier;
        Tracteur tracteur;
        Benne benne;
        Pressoir pressoir;
    }

    private Kit newKit(int benneKg, int pressoirKg) {
        Kit k = new Kit();
        k.chef = newUser("CHEF_EQUIPE");
        k.ouvrier = newOuvrier();
        k.tracteur = newTracteur();
        k.benne = newBenne(benneKg);
        k.pressoir = newPressoir(pressoirKg);
        return k;
    }

    private static String tourneeXml(String date, String creneau, Kit k, Recolte... recoltes) {
        return tourneeXml(date, creneau, k.chef == null ? null : k.chef.getId(), k.pressoir.getId(),
                k.ouvrier == null ? null : k.ouvrier.getId(),
                k.tracteur == null ? null : k.tracteur.getId(),
                k.benne == null ? null : k.benne.getId(), recoltes);
    }

    private static String tourneeXml(String date, String creneau, String chefId, String pressoirId,
                                     String ouvrierId, String tracteurId, String benneId, Recolte... recoltes) {
        StringBuilder sb = new StringBuilder("<tournee>");
        sb.append("<date>").append(date).append("</date>");
        sb.append("<creneau>").append(creneau).append("</creneau>");
        if (chefId != null) sb.append("<chefEquipeId>").append(chefId).append("</chefEquipeId>");
        sb.append("<pressoirId>").append(pressoirId).append("</pressoirId>");
        sb.append("<ouvrierIds>");
        if (ouvrierId != null) sb.append("<ouvrierId>").append(ouvrierId).append("</ouvrierId>");
        sb.append("</ouvrierIds><tracteurIds>");
        if (tracteurId != null) sb.append("<tracteurId>").append(tracteurId).append("</tracteurId>");
        sb.append("</tracteurIds><benneIds>");
        if (benneId != null) sb.append("<benneId>").append(benneId).append("</benneId>");
        sb.append("</benneIds><etapes>");
        int i = 1;
        for (Recolte r : recoltes) {
            sb.append("<etape><ordre>").append(i++).append("</ordre><recolteId>")
                    .append(r.getId()).append("</recolteId></etape>");
        }
        sb.append("</etapes></tournee>");
        return sb.toString();
    }

    private static String propositionXml(Recolte... recoltes) {
        StringBuilder sb = new StringBuilder("<propositionRequest><recolteIds>");
        for (Recolte r : recoltes) sb.append("<recolteId>").append(r.getId()).append("</recolteId>");
        return sb.append("</recolteIds></propositionRequest>").toString();
    }

    private static String idOf(MvcResult result) throws Exception {
        Matcher m = Pattern.compile("<tournee id=\"([^\"]+)\"").matcher(result.getResponse().getContentAsString());
        assertTrue(m.find(), "id de tournée absent de la réponse");
        return m.group(1);
    }

    // ── Happy path ───────────────────────────────────────────────────────────

    @Test
    void creer_happyPath_createsTourneeReservationsAndPlanifiesRecoltes() throws Exception {
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r1 = validee(farmer, 300);
        Recolte r2 = validee(farmer, 200);
        Kit k = newKit(1000, 5000);
        String date = nextDate();

        MvcResult res = xmlPost("/tournees", tourneeXml(date, "MATIN", k, r1, r2), token)
                .andExpect(status().isCreated())
                .andExpect(xpath("/tournee/statut").string("PLANIFIEE"))
                .andExpect(xpath("/tournee/volumeEstimeKg").number(500.0))
                .andExpect(xpath("/tournee/avancementPct").number(0.0))
                .andExpect(xpath("/tournee/etapes/etape[1]/recolteId").string(r1.getId()))
                .andExpect(xpath("/tournee/etapes/etape[2]/statut").string("A_RECOLTER"))
                .andReturn();
        String id = idOf(res);

        // 4 reservations: chef, ouvrier, tracteur, benne
        assertEquals(4, reservationRepository.findByTourneeId(id).size());
        // récoltes planned and linked
        for (Recolte r : new Recolte[]{r1, r2}) {
            Recolte reloaded = recolteRepository.findById(r.getId()).orElseThrow();
            assertEquals("PLANIFIEE", reloaded.getStatut());
            assertEquals(id, reloaded.getTourneeId());
        }
        // notifications: farmer and chef
        assertTrue(notificationRepository.findByDestinataireId(farmer.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("Votre récolte est planifiée")));
        assertTrue(notificationRepository.findByDestinataireId(k.chef.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("tournée")));
        // XML archive (validated by tournee.xsd when written)
        assertTrue(store.getDocument("exports/tournees/" + id + ".xml").isPresent());

        // readable afterwards
        xmlGet("/tournees/" + id, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tournee/chefEquipeNom").exists());
    }

    // ── Validation rules ─────────────────────────────────────────────────────

    @Test
    void creer_pastDate_is422() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        String yesterday = LocalDate.now().minusDays(1).toString();
        xmlPost("/tournees", tourneeXml(yesterday, "MATIN", k, r), token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("VALIDATION_ERROR"));
    }

    @Test
    void creer_recolteNotValidee_is422() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = newRecolte(newUser("AGRICULTEUR"), "PLANIFIEE", "DECLAREE", "VERTE", 34.7, 10.7, 100);
        Kit k = newKit(1000, 5000);
        xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("RECOLTE_NON_VALIDEE"));
    }

    @Test
    void creer_missingTracteur_is422RessourcesInsuffisantes_withSuggestion() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        k.tracteur = null;
        xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("RESSOURCES_INSUFFISANTES"))
                .andExpect(xpath("/error/details/detail[contains(., 'Date suggérée') or . = 'aucune date proche']")
                        .exists());
        // nothing was written
        assertEquals("VALIDEE", recolteRepository.findById(r.getId()).orElseThrow().getStatut());
    }

    @Test
    void creer_missingChef_is422RessourcesInsuffisantes() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        k.chef = null;
        xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("RESSOURCES_INSUFFISANTES"));
    }

    @Test
    void creer_volumeAboveBennes_is422VolumeIncompatible() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 300);
        Kit k = newKit(100, 5000); // 100 kg of bennes for 300 kg
        xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/error/code").string("VOLUME_INCOMPATIBLE"));
    }

    @Test
    void creer_pressoirTooSmall_is409PressoirSature_withAlternatives() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 300);
        Kit k = newKit(1000, 200); // pressoir takes 200 kg a day
        Pressoir big = newPressoir(5000);
        xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("PRESSOIR_SATURE"))
                .andExpect(xpath("/error/details/detail[contains(., 'Pressoir alternatif') and contains(., '"
                        + big.getId() + "')]").exists());
    }

    @Test
    void creer_pressoirCapacityCountsExistingTourneesOfTheDay() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Utilisateur farmer = newUser("AGRICULTEUR");
        Recolte r1 = validee(farmer, 300);
        Recolte r2 = validee(farmer, 300);
        Kit k1 = newKit(1000, 500); // pressoir: 500 kg/day, shared by both tournées
        Kit k2 = newKit(1000, 500);
        k2.pressoir = k1.pressoir;
        String date = nextDate();

        xmlPost("/tournees", tourneeXml(date, "MATIN", k1, r1), token).andExpect(status().isCreated());
        // 300 already used, 200 left, 300 asked → saturated (different slot, different resources)
        xmlPost("/tournees", tourneeXml(date, "APRES_MIDI", k2, r2), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("PRESSOIR_SATURE"));
    }

    // ── Calendar conflicts ───────────────────────────────────────────────────

    @Test
    void creer_sameTractorSameDay_is409ConflitCalendrier_withSuggestion() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Utilisateur farmer = newUser("AGRICULTEUR");
        Recolte r1 = validee(farmer, 100);
        Recolte r2 = validee(farmer, 100);
        Kit k1 = newKit(1000, 5000);
        Kit k2 = newKit(1000, 5000);
        k2.tracteur = k1.tracteur; // same tractor
        String date = nextDate();

        xmlPost("/tournees", tourneeXml(date, "MATIN", k1, r1), token).andExpect(status().isCreated());

        // MATIN vs JOURNEE overlap
        xmlPost("/tournees", tourneeXml(date, "JOURNEE", k2, r2), token)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("CONFLIT_CALENDRIER"))
                .andExpect(xpath("/error/details/detail[contains(., '" + k1.tracteur.getImmatriculation() + "')]")
                        .exists())
                .andExpect(xpath("/error/details/detail[contains(., 'Date suggérée') or . = 'aucune date proche']")
                        .exists());
        assertEquals("VALIDEE", recolteRepository.findById(r2.getId()).orElseThrow().getStatut());

        // the other half-day does not overlap a MATIN booking
        xmlPost("/tournees", tourneeXml(date, "APRES_MIDI", k2, r2), token).andExpect(status().isCreated());
    }

    // ── Cancellation ─────────────────────────────────────────────────────────

    @Test
    void annuler_freesResourcesAndRecoltes() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Utilisateur farmer = newUser("AGRICULTEUR");
        Recolte r1 = validee(farmer, 100);
        Recolte r2 = validee(farmer, 100);
        Kit k = newKit(1000, 5000);
        String date = nextDate();

        String id = idOf(xmlPost("/tournees", tourneeXml(date, "JOURNEE", k, r1), token)
                .andExpect(status().isCreated()).andReturn());

        xmlPost("/tournees/" + id + "/annuler", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tournee/statut").string("ANNULEE"));

        assertTrue(reservationRepository.findByTourneeId(id).isEmpty());
        Recolte reloaded = recolteRepository.findById(r1.getId()).orElseThrow();
        assertEquals("VALIDEE", reloaded.getStatut());
        assertTrue(reloaded.getTourneeId() == null || reloaded.getTourneeId().isBlank());
        assertTrue(notificationRepository.findByDestinataireId(farmer.getId()).stream()
                .anyMatch(n -> n.getMessage().contains("annulée")));

        // cancelling twice is refused
        xmlPost("/tournees/" + id + "/annuler", "", token).andExpect(status().isConflict());

        // the same tractor can now be booked again, and the cancelled volume no longer counts
        xmlPost("/tournees", tourneeXml(date, "JOURNEE", k, r2), token).andExpect(status().isCreated());
    }

    // ── Order of passage ─────────────────────────────────────────────────────

    @Test
    void proposition_urgentFirst_thenMaturity_thenNearestNeighbour() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Utilisateur farmer = newUser("AGRICULTEUR");
        // coop is around (34.74, 10.76): "near" is a few km away, "far" about 90 km
        Recolte verteNear = newRecolte(farmer, "PLANIFIEE", "VALIDEE", "VERTE", 34.75, 10.76, 100);
        Recolte optimaleFar = newRecolte(farmer, "PLANIFIEE", "VALIDEE", "OPTIMALE", 35.55, 10.76, 100);
        Recolte optimaleNear = newRecolte(farmer, "PLANIFIEE", "VALIDEE", "OPTIMALE", 34.76, 10.76, 100);
        Recolte urgentVerteFar = newRecolte(farmer, "URGENTE", "VALIDEE", "VERTE", 35.60, 10.76, 100);
        Recolte avancee = newRecolte(farmer, "PLANIFIEE", "VALIDEE", "AVANCEE", 34.80, 10.76, 100);

        xmlPost("/tournees/proposition", propositionXml(verteNear, optimaleFar, optimaleNear, urgentVerteFar, avancee),
                token)
                .andExpect(status().isOk())
                .andExpect(xpath("/proposition/recolteIds/recolteId[1]").string(urgentVerteFar.getId()))
                .andExpect(xpath("/proposition/recolteIds/recolteId[2]").string(optimaleNear.getId()))
                .andExpect(xpath("/proposition/recolteIds/recolteId[3]").string(optimaleFar.getId()))
                .andExpect(xpath("/proposition/recolteIds/recolteId[4]").string(avancee.getId()))
                .andExpect(xpath("/proposition/recolteIds/recolteId[5]").string(verteNear.getId()))
                .andExpect(xpath("/proposition/items/item[1]/urgence").string("true"))
                .andExpect(xpath("/proposition/items/item[2]/maturite").string("OPTIMALE"))
                .andExpect(xpath("/proposition/items/item[2]/distanceKm").exists())
                .andExpect(xpath("/proposition/items/item[2]/vergerNom").exists());
    }

    @Test
    void proposition_rejectsRecoltesNotValidee_is422() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte declared = newRecolte(newUser("AGRICULTEUR"), "PLANIFIEE", "DECLAREE", "VERTE", 34.7, 10.7, 100);
        xmlPost("/tournees/proposition", propositionXml(declared), token)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void proposition_warnsAboutAnnouncedRain() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        String date = nextDate();
        MeteoReleve m = new MeteoReleve();
        m.setDate(date);
        m.setZone("Test");
        m.setPluieMm(12);
        m.setTemperatureC(15);
        m.setRisque("PLUIE");
        meteoReleveRepository.save(m);

        xmlPost("/tournees/proposition?date=" + date, propositionXml(r), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/proposition/avertissements/avertissement").string("Pluie annoncée le " + date));
        xmlPost("/tournees/proposition?date=" + LocalDate.now().plusDays(3), propositionXml(r), token)
                .andExpect(status().isOk())
                .andExpect(xpath("/proposition/avertissements/avertissement").doesNotExist());
    }

    // ── Availability ─────────────────────────────────────────────────────────

    @Test
    void disponibilites_excludeReservedResources_andReportPressoirCapacity() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 300);
        Kit k = newKit(1000, 5000);
        String date = nextDate();

        String url = "/tournees/disponibilites?date=" + date + "&creneau=MATIN";
        xmlGet(url, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/disponibilites/tracteurs/tracteur[@id='" + k.tracteur.getId() + "']").exists())
                .andExpect(xpath("/disponibilites/chefsEquipe/chefEquipe[@id='" + k.chef.getId() + "']").exists())
                .andExpect(xpath("/disponibilites/pressoirs/pressoir[@id='" + k.pressoir.getId()
                        + "']/capaciteRestanteKg").number(5000.0));

        xmlPost("/tournees", tourneeXml(date, "MATIN", k, r), token).andExpect(status().isCreated());

        xmlGet(url, token)
                .andExpect(xpath("/disponibilites/tracteurs/tracteur[@id='" + k.tracteur.getId() + "']")
                        .doesNotExist())
                .andExpect(xpath("/disponibilites/ouvriers/ouvrier[@id='" + k.ouvrier.getId() + "']").doesNotExist())
                .andExpect(xpath("/disponibilites/bennes/benne[@id='" + k.benne.getId() + "']").doesNotExist())
                .andExpect(xpath("/disponibilites/chefsEquipe/chefEquipe[@id='" + k.chef.getId() + "']")
                        .doesNotExist())
                .andExpect(xpath("/disponibilites/pressoirs/pressoir[@id='" + k.pressoir.getId()
                        + "']/capaciteRestanteKg").number(4700.0));
        // JOURNEE overlaps a MATIN booking, APRES_MIDI does not
        xmlGet("/tournees/disponibilites?date=" + date + "&creneau=JOURNEE", token)
                .andExpect(xpath("/disponibilites/tracteurs/tracteur[@id='" + k.tracteur.getId() + "']")
                        .doesNotExist());
        xmlGet("/tournees/disponibilites?date=" + date + "&creneau=APRES_MIDI", token)
                .andExpect(xpath("/disponibilites/tracteurs/tracteur[@id='" + k.tracteur.getId() + "']").exists());
    }

    @Test
    void disponibilites_invalidCreneau_is422() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        xmlGet("/tournees/disponibilites?date=" + nextDate() + "&creneau=NUIT", token)
                .andExpect(status().isUnprocessableEntity());
    }

    // ── Listing and permissions ──────────────────────────────────────────────

    @Test
    void list_filtersAndRoles() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        String date = nextDate();
        String id = idOf(xmlPost("/tournees", tourneeXml(date, "MATIN", k, r), token)
                .andExpect(status().isCreated()).andReturn());

        xmlGet("/tournees?statut=PLANIFIEE&date=" + date, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/tournees/tournee[@id='" + id + "']/nbVergers").number(1.0));
        xmlGet("/tournees?statut=ANNULEE&date=" + date, token)
                .andExpect(xpath("/tournees/tournee[@id='" + id + "']").doesNotExist());
        xmlGet("/tournees?statut=BIDON", token).andExpect(status().isUnprocessableEntity());

        xmlGet("/tournees", tokenFor(newUser("RESPONSABLE_LOGISTIQUE"))).andExpect(status().isOk());
        xmlGet("/tournees", tokenFor(newUser("AGRICULTEUR"))).andExpect(status().isForbidden());
    }

    @Test
    void create_wrongRole_is403() throws Exception {
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        String xml = tourneeXml(nextDate(), "MATIN", k, r);
        xmlPost("/tournees", xml, tokenFor(newUser("AGRICULTEUR"))).andExpect(status().isForbidden());
        xmlPost("/tournees", xml, tokenFor(newUser("RESPONSABLE_LOGISTIQUE"))).andExpect(status().isForbidden());
        xmlPost("/tournees", xml, null).andExpect(status().isUnauthorized());
    }

    @Test
    void get_chefOnlySeesOwnTournee() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_COLLECTE"));
        Recolte r = validee(newUser("AGRICULTEUR"), 100);
        Kit k = newKit(1000, 5000);
        String id = idOf(xmlPost("/tournees", tourneeXml(nextDate(), "MATIN", k, r), token)
                .andExpect(status().isCreated()).andReturn());

        xmlGet("/tournees/" + id, tokenFor(k.chef)).andExpect(status().isOk());
        xmlGet("/tournees/" + id, tokenFor(newUser("CHEF_EQUIPE"))).andExpect(status().isForbidden());
        xmlGet("/tournees/inconnue", token).andExpect(status().isNotFound());
    }
}
