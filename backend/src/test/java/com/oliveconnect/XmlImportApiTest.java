package com.oliveconnect;

import com.oliveconnect.common.Dates;
import com.oliveconnect.common.PasswordHasher;
import com.oliveconnect.model.ImportLog;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Session;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.ImportLogRepository;
import com.oliveconnect.repository.MeteoReleveRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.service.ImportScheduler;
import com.oliveconnect.service.XmlImportService;
import com.oliveconnect.xml.XmlMapper;
import com.oliveconnect.xml.XmlStore;
import com.oliveconnect.xml.XsdValidator;
import org.basex.core.Context;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.UUID;
import java.util.function.Consumer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

class XmlImportApiTest extends AbstractApiTest {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private VarieteRepository varieteRepository;
    @Autowired private VergerRepository vergerRepository;
    @Autowired private OuvrierRepository ouvrierRepository;
    @Autowired private TracteurRepository tracteurRepository;
    @Autowired private BenneRepository benneRepository;
    @Autowired private PressoirRepository pressoirRepository;
    @Autowired private MeteoReleveRepository meteoReleveRepository;
    @Autowired private ImportLogRepository importLogRepository;
    @Autowired private ImportScheduler importScheduler;
    @Autowired private XsdValidator xsdValidator;
    @Autowired private XmlMapper xmlMapper;
    @Autowired private Context basexContext;

    @Value("${oliveconnect.import.dir}")
    private String inboxDir;

    // ── helpers ──────────────────────────────────────────────────────────────

    private Utilisateur newUser(String role) {
        Utilisateur u = new Utilisateur();
        u.setEmail(UUID.randomUUID().toString().substring(0, 8) + "@import.tn");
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

    private String adminToken() {
        return tokenFor(newUser("ADMINISTRATEUR"));
    }

    private static String sfx() {
        return UUID.randomUUID().toString().substring(0, 6);
    }

    private org.springframework.test.web.servlet.ResultActions importXml(
            String source, String xml, boolean dryRun, String token) throws Exception {
        return mockMvc.perform(post("/xml/import?source=" + source + "&dryRun=" + dryRun)
                .contentType(MediaType.APPLICATION_XML)
                .accept(MediaType.APPLICATION_XML)
                .header("Authorization", "Bearer " + token)
                .content(xml.getBytes(StandardCharsets.UTF_8)));
    }

    /** A valid referentiels document with one record of each kind, all with unique keys. */
    private static String referentielsXml(String s, String farmerEmail) {
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                + "<referentiels>\n"
                + "  <varietes><variete nom=\"Var" + s + "\" description=\"Test\"/></varietes>\n"
                + "  <vergers><verger agriculteurEmail=\"" + farmerEmail + "\" nom=\"Verger " + s
                + "\" parcelle=\"P-1\" varieteNom=\"Var" + s + "\" superficieHa=\"4.5\" latitude=\"34.7\" longitude=\"10.7\"/></vergers>\n"
                + "  <ouvriers><ouvrier nom=\"Ouvrier " + s + "\" telephone=\"20123456\"/></ouvriers>\n"
                + "  <tracteurs><tracteur immatriculation=\"TR-" + s + "\" etat=\"BON\"/></tracteurs>\n"
                + "  <bennes><benne code=\"B-" + s + "\" capaciteKg=\"900\" etat=\"BON\"/></bennes>\n"
                + "  <pressoirs><pressoir nom=\"Pressoir " + s + "\" latitude=\"34.75\" longitude=\"10.74\" capaciteParDefautKg=\"4000\"/></pressoirs>\n"
                + "</referentiels>\n";
    }

    // ── tests ────────────────────────────────────────────────────────────────

    @Test
    void validReferentielsImport_countsThenSecondImportIsAllUpdates() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();
        String xml = referentielsXml(s, farmer.getEmail());

        importXml("REFERENTIELS", xml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/statut").string("SUCCES"))
                .andExpect(xpath("/importLog/origine").string("MANUEL"))
                .andExpect(xpath("/importLog/crees").string("6"))
                .andExpect(xpath("/importLog/misAJour").string("0"))
                .andExpect(xpath("/importLog/rejetes").string("0"));

        assertThat(varieteRepository.findAll()).anyMatch(v -> ("Var" + s).equals(v.getNom()));
        assertThat(vergerRepository.findByAgriculteurId(farmer.getId())).hasSize(1);
        assertThat(ouvrierRepository.findAll()).anyMatch(o -> ("Ouvrier " + s).equals(o.getNom()) && o.isDisponible());
        assertThat(tracteurRepository.findAll()).anyMatch(t -> ("TR-" + s).equals(t.getImmatriculation()));
        assertThat(benneRepository.findAll()).anyMatch(b -> ("B-" + s).equals(b.getCode()) && b.getCapaciteKg() == 900);
        assertThat(pressoirRepository.findByNom("Pressoir " + s)).isPresent();

        // same file again: nothing new, everything updated, no duplicate created
        importXml("REFERENTIELS", xml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("0"))
                .andExpect(xpath("/importLog/misAJour").string("6"));
        assertThat(vergerRepository.findByAgriculteurId(farmer.getId())).hasSize(1);
        assertThat(benneRepository.findAll().stream().filter(b -> ("B-" + s).equals(b.getCode())).count()).isEqualTo(1);

        // the journal lists both runs, newest first
        xmlGet("/xml/imports", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLogs/importLog[1]/misAJour").string("6"));
    }

    @Test
    void sampleFilesImportCleanly() throws Exception {
        String token = adminToken();
        // the samples refer to the demo farmer
        if (utilisateurRepository.findByEmail("agriculteur@oliveconnect.tn").isEmpty()) {
            Utilisateur f = newUser("AGRICULTEUR");
            f.setEmail("agriculteur@oliveconnect.tn");
            utilisateurRepository.save(f);
        }
        String referentiels = xmlGet("/xml/sample?source=REFERENTIELS", token)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        importXml("REFERENTIELS", referentiels, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/rejetes").string("0"));

        String dynamiques = xmlGet("/xml/sample?source=DYNAMIQUES", token)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        importXml("DYNAMIQUES", dynamiques, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/rejetes").string("0"));
        assertThat(meteoReleveRepository.findAll()).isNotEmpty();
    }

    @Test
    void malformedXml_isEchecWithLineAndNothingChanges() throws Exception {
        String s = sfx();
        String token = adminToken();
        int before = ouvrierRepository.findAll().size();
        String xml = "<referentiels>\n  <ouvriers>\n    <ouvrier nom=\"Ouvrier " + s + "\" telephone=\"20123456\">\n  </ouvriers>\n</referentiels>\n";

        MvcResult r = importXml("REFERENTIELS", xml, false, token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/importLog/statut").string("ECHEC"))
                .andExpect(xpath("/importLog/crees").string("0"))
                .andReturn();
        String body = r.getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(body).contains("mal formé");
        assertThat(ouvrierRepository.findAll()).hasSize(before);
        // the failure is journalised
        assertThat(importLogRepository.findAllNewestFirst().get(0).getStatut()).isEqualTo("ECHEC");
    }

    @Test
    void xsdInvalidXml_listsEveryErrorWithLines_andWritesNothing() throws Exception {
        String s = sfx();
        String token = adminToken();
        // line 3: unknown etat; line 4: capacity out of range; line 5: bad plate; line 2 is valid
        String xml = "<referentiels>\n"
                + "  <ouvriers><ouvrier nom=\"Ouvrier " + s + "\" telephone=\"20123456\"/></ouvriers>\n"
                + "  <tracteurs><tracteur immatriculation=\"TR-" + s + "\" etat=\"CASSE\"/></tracteurs>\n"
                + "  <bennes><benne code=\"B-" + s + "\" capaciteKg=\"99999\" etat=\"BON\"/></bennes>\n"
                + "  <pressoirs><pressoir nom=\"P" + s + "\" latitude=\"340\" longitude=\"10\" capaciteParDefautKg=\"10\"/></pressoirs>\n"
                + "</referentiels>\n";

        importXml("REFERENTIELS", xml, false, token)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(xpath("/importLog/statut").string("ECHEC"))
                .andExpect(xpath("/importLog/crees").string("0"))
                .andExpect(xpath("count(/importLog/erreurs/erreur) >= 3").booleanValue(true))
                .andExpect(xpath("/importLog/erreurs/erreur[element='tracteur']/ligne").string("3"))
                .andExpect(xpath("/importLog/erreurs/erreur[element='benne']/ligne").string("4"))
                .andExpect(xpath("/importLog/erreurs/erreur[element='pressoir']/ligne").string("5"));

        // nothing at all was written, not even the valid worker
        assertThat(ouvrierRepository.findAll()).noneMatch(o -> ("Ouvrier " + s).equals(o.getNom()));
        assertThat(tracteurRepository.findAll()).noneMatch(t -> ("TR-" + s).equals(t.getImmatriculation()));
    }

    @Test
    void unknownReference_rejectsOnlyThatRecord() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();
        String xml = "<referentiels>\n"
                + "  <varietes><variete nom=\"Var" + s + "\"/></varietes>\n"
                + "  <vergers>\n"
                + "    <verger agriculteurEmail=\"" + farmer.getEmail() + "\" nom=\"Bon " + s + "\" parcelle=\"P\" varieteNom=\"Var" + s + "\" superficieHa=\"1\" latitude=\"34\" longitude=\"10\"/>\n"
                + "    <verger agriculteurEmail=\"inconnu" + s + "@x.tn\" nom=\"Orphelin\" parcelle=\"P\" varieteNom=\"Var" + s + "\" superficieHa=\"1\" latitude=\"34\" longitude=\"10\"/>\n"
                + "    <verger agriculteurEmail=\"" + farmer.getEmail() + "\" nom=\"SansVariete\" parcelle=\"P\" varieteNom=\"Nexiste" + s + "\" superficieHa=\"1\" latitude=\"34\" longitude=\"10\"/>\n"
                + "  </vergers>\n"
                + "</referentiels>\n";

        importXml("REFERENTIELS", xml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/statut").string("SUCCES"))
                .andExpect(xpath("/importLog/crees").string("2"))
                .andExpect(xpath("/importLog/rejetes").string("2"))
                .andExpect(xpath("count(/importLog/erreurs/erreur)").number(2.0))
                .andExpect(xpath("/importLog/erreurs/erreur[1]/ligne").string("5"))
                .andExpect(xpath("/importLog/erreurs/erreur[1]/element").string("verger"))
                .andExpect(xpath("/importLog/erreurs/erreur[2]/ligne").string("6"));

        assertThat(vergerRepository.findByAgriculteurId(farmer.getId())).hasSize(1);
    }

    @Test
    void dynamicImport_updatesMaturity_overrides_andRejectsUnknownReferences() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();
        importXml("REFERENTIELS", referentielsXml(s, farmer.getEmail()), false, token).andExpect(status().isOk());
        String demain = LocalDate.parse(Dates.todayIso()).plusDays(1).toString();

        String xml = "<donneesDynamiques>\n"
                + "  <meteo date=\"" + demain + "\" zone=\"Z" + s + "\" pluieMm=\"3.5\" temperatureC=\"16\" risque=\"PLUIE\"/>\n"
                + "  <maturite agriculteurEmail=\"" + farmer.getEmail() + "\" vergerNom=\"Verger " + s + "\" niveau=\"OPTIMALE\" date=\"" + demain + "\"/>\n"
                + "  <maturite agriculteurEmail=\"" + farmer.getEmail() + "\" vergerNom=\"Inconnu\" niveau=\"OPTIMALE\" date=\"" + demain + "\"/>\n"
                + "  <capacite pressoirNom=\"Pressoir " + s + "\" date=\"" + demain + "\" kg=\"1234\"/>\n"
                + "  <capacite pressoirNom=\"Inconnu" + s + "\" date=\"" + demain + "\" kg=\"1\"/>\n"
                + "</donneesDynamiques>\n";

        importXml("DYNAMIQUES", xml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("2"))      // 1 meteo + 1 override
                .andExpect(xpath("/importLog/misAJour").string("1"))   // 1 maturity
                .andExpect(xpath("/importLog/rejetes").string("2"));

        Verger v = vergerRepository.findByAgriculteurId(farmer.getId()).get(0);
        assertThat(v.getMaturite()).isEqualTo("OPTIMALE");
        Pressoir p = pressoirRepository.findByNom("Pressoir " + s).orElseThrow();
        assertThat(p.getCapacites()).hasSize(1);
        assertThat(p.getCapacites().get(0).getKg()).isEqualTo(1234);
        assertThat(meteoReleveRepository.findAll()).anyMatch(m -> ("Z" + s).equals(m.getZone()));

        // importing the same override again replaces it instead of duplicating it
        importXml("DYNAMIQUES", xml, false, token).andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("0"));
        assertThat(pressoirRepository.findByNom("Pressoir " + s).orElseThrow().getCapacites()).hasSize(1);
    }

    @Test
    void dryRun_countsWithoutWriting() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();

        importXml("REFERENTIELS", referentielsXml(s, farmer.getEmail()), true, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("6"));
        assertThat(vergerRepository.findByAgriculteurId(farmer.getId())).isEmpty();
        assertThat(benneRepository.findAll()).noneMatch(b -> ("B-" + s).equals(b.getCode()));
    }

    @Test
    void failureDuringTheWrite_rollsEverythingBack_andIsJournalised() {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        // A store whose atomic write fails after all the operations were queued
        XmlStore failing = new XmlStore(basexContext, xmlMapper, xsdValidator) {
            @Override
            public void atomically(Consumer<Batch> operations) {
                super.atomically(batch -> {
                    operations.accept(batch);
                    throw new IllegalStateException("panne simulée");
                });
            }
        };
        XmlImportService service = new XmlImportService(failing, xmlMapper, importLogRepository,
                varieteRepository, vergerRepository, utilisateurRepository, ouvrierRepository,
                tracteurRepository, benneRepository, pressoirRepository, meteoReleveRepository);

        ImportLog log = service.importer("REFERENTIELS", referentielsXml(s, farmer.getEmail()),
                "MANUEL", null, false);

        assertThat(log.getStatut()).isEqualTo("ECHEC");
        assertThat(log.getCrees()).isZero();
        assertThat(log.getErreurs()).anyMatch(e -> e.getMessage().contains("aucune donnée n'a été modifiée"));
        // no partial data
        assertThat(varieteRepository.findAll()).noneMatch(v -> ("Var" + s).equals(v.getNom()));
        assertThat(vergerRepository.findByAgriculteurId(farmer.getId())).isEmpty();
        assertThat(ouvrierRepository.findAll()).noneMatch(o -> ("Ouvrier " + s).equals(o.getNom()));
        assertThat(tracteurRepository.findAll()).noneMatch(t -> ("TR-" + s).equals(t.getImmatriculation()));
        assertThat(benneRepository.findAll()).noneMatch(b -> ("B-" + s).equals(b.getCode()));
        assertThat(pressoirRepository.findByNom("Pressoir " + s)).isEmpty();
        // the log itself is stored even though the data write failed
        assertThat(importLogRepository.findById(log.getId())).isPresent();
    }

    @Test
    void exportValidatesAgainstItsXsd_andReimportsCleanly() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();
        importXml("REFERENTIELS", referentielsXml(s, farmer.getEmail()), false, token).andExpect(status().isOk());
        String demain = LocalDate.parse(Dates.todayIso()).plusDays(1).toString();
        importXml("DYNAMIQUES", "<donneesDynamiques><meteo date=\"" + demain
                + "\" pluieMm=\"1\" temperatureC=\"15\" risque=\"AUCUN\"/><capacite pressoirNom=\"Pressoir " + s
                + "\" date=\"" + demain + "\" kg=\"10\"/></donneesDynamiques>", false, token).andExpect(status().isOk());

        MvcResult ref = xmlGet("/xml/export?type=REFERENTIELS", token).andExpect(status().isOk()).andReturn();
        assertThat(ref.getResponse().getHeader("Content-Disposition")).contains("attachment").contains("referentiels.xml");
        String refXml = ref.getResponse().getContentAsString(StandardCharsets.UTF_8);
        xsdValidator.validate(refXml, "referentiels.xsd");
        assertThat(refXml).contains("Ouvrier " + s);

        MvcResult dyn = xmlGet("/xml/export?type=DYNAMIQUES", token).andExpect(status().isOk()).andReturn();
        assertThat(dyn.getResponse().getHeader("Content-Disposition")).contains("dynamiques.xml");
        String dynXml = dyn.getResponse().getContentAsString(StandardCharsets.UTF_8);
        xsdValidator.validate(dynXml, "donneesDynamiques.xsd");

        // round trip: the exported document imports without creating or rejecting anything
        importXml("REFERENTIELS", refXml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("0"))
                .andExpect(xpath("/importLog/rejetes").string("0"));
        importXml("DYNAMIQUES", dynXml, false, token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLog/crees").string("0"))
                .andExpect(xpath("/importLog/rejetes").string("0"));

        xmlGet("/xml/export?type=AUTRE", token).andExpect(status().isUnprocessableEntity());
    }

    @Test
    void scheduledScan_importsDroppedFile_movesIt_andNeverReprocessesIt() throws Exception {
        String s = sfx();
        Utilisateur farmer = newUser("AGRICULTEUR");
        String token = adminToken();
        Path inbox = Path.of(inboxDir);
        Files.createDirectories(inbox);
        String name = "referentiels-" + s + ".xml";
        Files.writeString(inbox.resolve(name), referentielsXml(s, farmer.getEmail()), StandardCharsets.UTF_8);
        // a file that is not an import file is left alone
        Files.writeString(inbox.resolve("notes-" + s + ".xml"), "<x/>", StandardCharsets.UTF_8);

        xmlPost("/xml/import/declencher-planifie", "", token)
                .andExpect(status().isOk())
                .andExpect(xpath("/importLogs/importLog[fichier='" + name + "']/origine").string("PLANIFIE"))
                .andExpect(xpath("/importLogs/importLog[fichier='" + name + "']/statut").string("SUCCES"));

        assertThat(inbox.resolve(name)).doesNotExist();
        assertThat(inbox.resolve("processed").resolve(name)).exists();
        assertThat(inbox.resolve("notes-" + s + ".xml")).exists();
        assertThat(benneRepository.findAll()).anyMatch(b -> ("B-" + s).equals(b.getCode()));

        // a second run finds nothing to do for that file
        assertThat(importScheduler.scanNow()).noneMatch(l -> name.equals(l.getFichier()));

        // a broken file goes to rejected/
        String bad = "dynamiques-" + s + ".xml";
        Files.writeString(inbox.resolve(bad), "<donneesDynamiques><meteo/></donneesDynamiques>", StandardCharsets.UTF_8);
        xmlPost("/xml/import/declencher-planifie", "", token)
                .andExpect(xpath("/importLogs/importLog[fichier='" + bad + "']/statut").string("ECHEC"));
        assertThat(inbox.resolve("rejected").resolve(bad)).exists();
        assertThat(inbox.resolve(bad)).doesNotExist();
    }

    @Test
    void nonAdminIsForbidden() throws Exception {
        String token = tokenFor(newUser("RESPONSABLE_LOGISTIQUE"));
        importXml("REFERENTIELS", "<referentiels/>", false, token).andExpect(status().isForbidden());
        xmlGet("/xml/export?type=REFERENTIELS", token).andExpect(status().isForbidden());
        xmlGet("/xml/imports", token).andExpect(status().isForbidden());
        xmlGet("/xml/sample?source=REFERENTIELS", token).andExpect(status().isForbidden());
        xmlPost("/xml/import/declencher-planifie", "", token).andExpect(status().isForbidden());
        importXml("REFERENTIELS", "<referentiels/>", false, tokenFor(newUser("AGRICULTEUR")))
                .andExpect(status().isForbidden());
    }

    @Test
    void unknownSourceIs422() throws Exception {
        importXml("AUTRE", "<referentiels/>", false, adminToken()).andExpect(status().isUnprocessableEntity());
    }
}
