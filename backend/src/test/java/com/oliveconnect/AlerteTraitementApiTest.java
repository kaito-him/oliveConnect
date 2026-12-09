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
import com.oliveconnect.repository.RecolteRepository;
import com.oliveconnect.repository.TypeAlerteRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class AlerteTraitementApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private TypeAlerteRepository typeAlerteRepository;
    @Autowired private AlerteRepository alerteRepository;
    @Autowired private RecolteRepository recolteRepository;
    @Autowired private NotificationRepository notificationRepository;

    private Utilisateur farmer;
    private Utilisateur collecte;
    private String farmerToken;
    private String collecteToken;
    private Verger verger;
    private TypeAlerte typeMatuOpt;
    private TypeAlerte typePluie;

    @BeforeEach
    void setUp() {
        farmer = newUser("AGRICULTEUR");
        collecte = newUser("RESPONSABLE_COLLECTE");
        farmerToken = tokenFor(farmer);
        collecteToken = tokenFor(collecte);
        verger = newVerger(farmer);
        typeMatuOpt = seedType("MATURITE_OPTIMALE", "Maturité optimale");
        typePluie = seedType("PLUIE", "Pluie annoncée");
    }

    // ── Happy path: full life cycle ───────────────────────────────────────────

    @Test
    void fullHappyPath() throws Exception {
        // 1. Farmer reports alert
        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());

        // 2. Responsable prend en charge
        xmlPost("/alertes/" + a.getId() + "/prendre-en-charge", "", collecteToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/alerte/statut").string("EN_COURS_DE_TRAITEMENT"))
                .andExpect(xpath("/alerte/responsableId").string(collecte.getId()));

        // 3. Responsable clôture
        xmlPost("/alertes/" + a.getId() + "/cloturer",
                "<traitement><commentaire>Problème confirmé, verger traité.</commentaire></traitement>",
                collecteToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/alerte/statut").string("TRAITEE"));
    }

    // ── Reject from NOUVELLE ──────────────────────────────────────────────────

    @Test
    void rejeter_fromNouvelle_succeeds() throws Exception {
        Alerte a = createAlerte(verger.getId(), typePluie.getCode());
        xmlPost("/alertes/" + a.getId() + "/rejeter",
                "<traitement><motif>Alerte non pertinente.</motif></traitement>",
                collecteToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/alerte/statut").string("REJETEE"));
    }

    // ── Transform → urgent recolte VALIDEE ───────────────────────────────────

    @Test
    void transformer_creates_valideeRecolte() throws Exception {
        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());
        xmlPost("/alertes/" + a.getId() + "/prendre-en-charge", "", collecteToken)
                .andExpect(status().isOk());

        var result = xmlPost("/alertes/" + a.getId() + "/transformer-en-collecte-urgente",
                "<traitement><quantiteEstimeeKg>500</quantiteEstimeeKg></traitement>",
                collecteToken)
                .andExpect(status().isOk())
                .andExpect(xpath("/alerte/statut").string("TRAITEE"))
                .andReturn();

        // The created recolte should be VALIDEE
        String recolteId = recolteRepository.findAll().stream()
                .filter(r -> a.getId().equals(r.getAlerteId()))
                .map(r -> r.getId())
                .findFirst().orElse(null);
        assertTrue(recolteId != null, "Une récolte liée à l'alerte doit exister");
        assertTrue(recolteRepository.findById(recolteId)
                .map(r -> "VALIDEE".equals(r.getStatut())).orElse(false),
                "La récolte doit avoir le statut VALIDEE");
    }

    // ── Transform blocked by active recolte ──────────────────────────────────

    @Test
    void transformer_blocked_by_active_recolte() throws Exception {
        // Create a VALIDEE recolte on the same verger first
        com.oliveconnect.model.Recolte r = new com.oliveconnect.model.Recolte();
        r.setVergerId(verger.getId());
        r.setAgriculteurId(farmer.getId());
        r.setType("PLANIFIEE");
        r.setStatut("VALIDEE");
        r.setQuantiteEstimeeKg(300);
        r.setDateDeclaration(Dates.nowIso());
        r.setDateSouhaitee("2099-12-01");
        recolteRepository.save(r);

        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());
        xmlPost("/alertes/" + a.getId() + "/prendre-en-charge", "", collecteToken)
                .andExpect(status().isOk());

        xmlPost("/alertes/" + a.getId() + "/transformer-en-collecte-urgente",
                "<traitement><quantiteEstimeeKg>500</quantiteEstimeeKg></traitement>",
                collecteToken)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("RECOLTE_ACTIVE"));
    }

    // ── Wrong role 403 ────────────────────────────────────────────────────────

    @Test
    void prendreEnCharge_wrongRole_403() throws Exception {
        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());
        xmlPost("/alertes/" + a.getId() + "/prendre-en-charge", "", farmerToken)
                .andExpect(status().isForbidden());
    }

    // ── Farmer notified at each step ──────────────────────────────────────────

    @Test
    void notifications_sent_to_farmer() throws Exception {
        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());
        int before = notificationsFor(farmer.getId());

        xmlPost("/alertes/" + a.getId() + "/prendre-en-charge", "", collecteToken)
                .andExpect(status().isOk());
        xmlPost("/alertes/" + a.getId() + "/cloturer",
                "<traitement><commentaire>Traitement terminé.</commentaire></traitement>",
                collecteToken)
                .andExpect(status().isOk());

        int after = notificationsFor(farmer.getId());
        assertTrue(after >= before + 2, "L'agriculteur doit recevoir au moins 2 notifications");
    }

    // ── Invalid transition 409 ────────────────────────────────────────────────

    @Test
    void cloturer_from_nouvelle_is_conflict() throws Exception {
        Alerte a = createAlerte(verger.getId(), typeMatuOpt.getCode());
        xmlPost("/alertes/" + a.getId() + "/cloturer",
                "<traitement><commentaire>Commentaire direct.</commentaire></traitement>",
                collecteToken)
                .andExpect(status().isConflict())
                .andExpect(xpath("/error/code").string("INVALID_TRANSITION"));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Alerte createAlerte(String vergerId, String typeCode) {
        Alerte a = new Alerte();
        a.setVergerId(vergerId);
        a.setAgriculteurId(farmer.getId());
        a.setTypeCode(typeCode);
        a.setDescription("Description suffisamment longue pour être valide.");
        a.setLatitude(34.74);
        a.setLongitude(10.76);
        a.setStatut("NOUVELLE");
        a.setDateSignalement(Dates.nowIso());
        return alerteRepository.save(a);
    }

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@traitement.tn");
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

    private Verger newVerger(Utilisateur f) {
        Variete v = new Variete();
        v.setNom("Var-" + UUID.randomUUID().toString().substring(0, 6));
        v.setActif(true);
        varieteRepository.save(v);
        Verger vg = new Verger();
        vg.setAgriculteurId(f.getId());
        vg.setNom("Verger-" + UUID.randomUUID().toString().substring(0, 6));
        vg.setParcelle("P-02");
        vg.setVarieteId(v.getId());
        vg.setSuperficieHa(4.0);
        vg.setLatitude(34.74);
        vg.setLongitude(10.76);
        vg.setStatut("A_RECOLTER");
        vg.setMaturite("VERTE");
        return vergerRepository.save(vg);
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
