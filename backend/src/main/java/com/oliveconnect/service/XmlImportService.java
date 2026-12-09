package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Ids;
import com.oliveconnect.model.ImportLog;
import com.oliveconnect.model.MeteoReleve;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.model.xmlimport.DonneesDynamiquesDoc;
import com.oliveconnect.model.xmlimport.ReferentielsDoc;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.ImportLogRepository;
import com.oliveconnect.repository.MeteoReleveRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.xml.XmlMapper;
import com.oliveconnect.xml.XmlStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.xml.sax.Attributes;
import org.xml.sax.ErrorHandler;
import org.xml.sax.InputSource;
import org.xml.sax.Locator;
import org.xml.sax.SAXException;
import org.xml.sax.SAXParseException;
import org.xml.sax.helpers.DefaultHandler;

import javax.xml.XMLConstants;
import javax.xml.parsers.SAXParser;
import javax.xml.parsers.SAXParserFactory;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.Schema;
import javax.xml.validation.SchemaFactory;
import javax.xml.validation.ValidatorHandler;
import java.io.StringReader;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Deque;
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Imports reference data and dynamic data from XML documents.
 *
 * Pipeline (see {@link #importer}): 1) well-formedness, 2) XSD validation of the whole document,
 * 3) JAXB unmarshalling, 4) referential integrity (offending records are rejected one by one),
 * 5) dry-run stop, 6) one atomic write, 7) journal entry (always, written separately).
 */
@Service
public class XmlImportService {

    public static final String REFERENTIELS = "REFERENTIELS";
    public static final String DYNAMIQUES = "DYNAMIQUES";
    public static final String SUCCES = "SUCCES";
    public static final String ECHEC = "ECHEC";

    private static final Logger log = LoggerFactory.getLogger(XmlImportService.class);
    private static final int MAX_ERREURS = 500;
    private static final int MAX_MESSAGE = 600;

    private final XmlStore store;
    private final XmlMapper xmlMapper;
    private final ImportLogRepository importLogRepository;
    private final VarieteRepository varieteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;
    private final PressoirRepository pressoirRepository;
    private final MeteoReleveRepository meteoReleveRepository;

    private final ConcurrentHashMap<String, Schema> schemas = new ConcurrentHashMap<>();
    /** Serialises imports: each one reads the current data, builds a plan and writes it. */
    private final Object lock = new Object();

    public XmlImportService(XmlStore store,
                            XmlMapper xmlMapper,
                            ImportLogRepository importLogRepository,
                            VarieteRepository varieteRepository,
                            VergerRepository vergerRepository,
                            UtilisateurRepository utilisateurRepository,
                            OuvrierRepository ouvrierRepository,
                            TracteurRepository tracteurRepository,
                            BenneRepository benneRepository,
                            PressoirRepository pressoirRepository,
                            MeteoReleveRepository meteoReleveRepository) {
        this.store = store;
        this.xmlMapper = xmlMapper;
        this.importLogRepository = importLogRepository;
        this.varieteRepository = varieteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
        this.pressoirRepository = pressoirRepository;
        this.meteoReleveRepository = meteoReleveRepository;
    }

    // ── Journal ──────────────────────────────────────────────────────────────

    public List<ImportLog> journal() {
        return importLogRepository.findAllNewestFirst();
    }

    public ImportLog journalEntry(String id) {
        return importLogRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Entrée du journal introuvable"));
    }

    // ── Pipeline ─────────────────────────────────────────────────────────────

    /**
     * Runs the import pipeline and always persists an {@link ImportLog}.
     *
     * @param source  REFERENTIELS or DYNAMIQUES
     * @param origine MANUEL or PLANIFIE
     * @param fichier name of the file (may be null)
     * @param dryRun  when true, everything is checked and counted but nothing is written
     * @return the persisted log; statut ECHEC when the document was rejected as a whole
     */
    public ImportLog importer(String source, String xml, String origine, String fichier, boolean dryRun) {
        synchronized (lock) {
            Report report = new Report();
            boolean success;
            try {
                success = process(source, xml == null ? "" : xml, dryRun, report);
            } catch (Exception e) {
                log.error("Erreur inattendue pendant l'import {}", source, e);
                report.erreur(0, "(import)", "Erreur interne : " + e.getMessage());
                success = false;
            }
            if (!success) {
                report.crees = 0;
                report.misAJour = 0;
            }

            ImportLog entry = new ImportLog();
            entry.setSource(source);
            entry.setOrigine(origine);
            entry.setFichier(dryRun ? (fichier == null ? "[simulation]" : fichier + " [simulation]") : fichier);
            entry.setDate(Dates.nowIso());
            entry.setStatut(success ? SUCCES : ECHEC);
            entry.setCrees(report.crees);
            entry.setMisAJour(report.misAJour);
            entry.setRejetes(report.rejetes);
            entry.setErreurs(report.erreurs);
            // The log is written on its own: it must exist even when the data write failed.
            return importLogRepository.save(entry);
        }
    }

    /** Records a failed import for a file that could not even be read (scheduled scan). */
    public ImportLog journaliserEchec(String source, String origine, String fichier, String message) {
        ImportLog entry = new ImportLog();
        entry.setSource(source);
        entry.setOrigine(origine);
        entry.setFichier(fichier);
        entry.setDate(Dates.nowIso());
        entry.setStatut(ECHEC);
        entry.setErreurs(new ArrayList<>(List.of(new ImportLog.Erreur(0, "(fichier)", clean(message)))));
        return importLogRepository.save(entry);
    }

    private boolean process(String source, String xml, boolean dryRun, Report report) {
        // 1) well-formed? (also indexes the line of every element)
        LineIndex lines = checkWellFormed(xml, report);
        if (lines == null) return false;

        // 2) XSD validation of the schema of the source: any error rejects the whole document
        String xsd = REFERENTIELS.equals(source) ? "referentiels.xsd" : "donneesDynamiques.xsd";
        if (!validateXsd(xsd, xml, report)) return false;

        // 3) unmarshal + 4) referential integrity (builds the list of entities to write)
        Plan plan = new Plan();
        if (REFERENTIELS.equals(source)) {
            planReferentiels(xmlMapper.fromXml(xml, ReferentielsDoc.class), lines, plan, report);
        } else {
            planDynamiques(xmlMapper.fromXml(xml, DonneesDynamiquesDoc.class), lines, plan, report);
        }

        // 5) dry run: counts only
        if (dryRun) return true;

        // 6) ONE atomic write: either everything is stored or nothing is
        try {
            store.atomically(batch -> {
                for (Object entity : plan.entities) {
                    batch.save(entity);
                }
            });
        } catch (RuntimeException e) {
            String detail = e.getMessage();
            if (e instanceof ApiException api && !api.getDetails().isEmpty()) {
                detail = detail + " — " + String.join(" ; ", api.getDetails());
            }
            log.error("Écriture de l'import annulée", e);
            report.erreur(0, "(écriture)", "Import annulé, aucune donnée n'a été modifiée : " + detail);
            return false;
        }
        return true;
    }

    // ── Step 1: well-formedness ──────────────────────────────────────────────

    private LineIndex checkWellFormed(String xml, Report report) {
        LineIndex index = new LineIndex();
        try {
            saxParser().parse(new InputSource(new StringReader(xml)), index);
            return index;
        } catch (SAXParseException e) {
            report.erreur(Math.max(e.getLineNumber(), 0), "(document)",
                    "Document XML mal formé (colonne " + Math.max(e.getColumnNumber(), 0) + ") : " + e.getMessage());
        } catch (Exception e) {
            report.erreur(0, "(document)", "Document XML illisible : " + e.getMessage());
        }
        return null;
    }

    private static SAXParser saxParser() throws Exception {
        SAXParserFactory spf = SAXParserFactory.newInstance();
        spf.setNamespaceAware(true);
        spf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        spf.setFeature("http://xml.org/sax/features/external-general-entities", false);
        spf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
        spf.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
        return spf.newSAXParser();
    }

    /** Records the start line of each element, by name, in document order. */
    private static class LineIndex extends DefaultHandler {
        private final Map<String, List<Integer>> lines = new HashMap<>();
        private Locator locator;

        @Override
        public void setDocumentLocator(Locator locator) {
            this.locator = locator;
        }

        @Override
        public void startElement(String uri, String localName, String qName, Attributes atts) {
            String name = localName == null || localName.isEmpty() ? qName : localName;
            lines.computeIfAbsent(name, k -> new ArrayList<>())
                    .add(locator == null ? 0 : Math.max(locator.getLineNumber(), 0));
        }

        /** Line of the {@code index}-th (0-based) element called {@code name}; 0 when unknown. */
        int line(String name, int index) {
            List<Integer> l = lines.get(name);
            return l != null && index < l.size() ? l.get(index) : 0;
        }
    }

    // ── Step 2: XSD validation (collects every error) ────────────────────────

    private boolean validateXsd(String xsdName, String xml, Report report) {
        Schema schema = schemas.computeIfAbsent(xsdName, this::loadSchema);
        ValidatorHandler validator = schema.newValidatorHandler();
        TrackingHandler tracker = new TrackingHandler(validator);
        List<ImportLog.Erreur> errors = new ArrayList<>();
        validator.setErrorHandler(new ErrorHandler() {
            @Override
            public void warning(SAXParseException e) {
                // ignored
            }

            @Override
            public void error(SAXParseException e) {
                add(e);
            }

            @Override
            public void fatalError(SAXParseException e) {
                add(e);
            }

            private void add(SAXParseException e) {
                if (errors.size() < MAX_ERREURS) {
                    errors.add(new ImportLog.Erreur(Math.max(e.getLineNumber(), 0),
                            tracker.current(), clean(frenchXsdMessage(e.getMessage()))));
                }
            }
        });
        try {
            saxParser().parse(new InputSource(new StringReader(xml)), tracker);
        } catch (SAXParseException e) {
            errors.add(new ImportLog.Erreur(Math.max(e.getLineNumber(), 0), "(document)", clean(e.getMessage())));
        } catch (Exception e) {
            errors.add(new ImportLog.Erreur(0, "(document)", clean(e.getMessage())));
        }
        if (errors.isEmpty()) return true;
        report.erreurs.addAll(errors);
        return false;
    }

    private Schema loadSchema(String xsdName) {
        try {
            var url = getClass().getResource("/xsd/" + xsdName);
            if (url == null) throw new IllegalArgumentException("XSD introuvable : " + xsdName);
            SchemaFactory factory = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI);
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            return factory.newSchema(new StreamSource(url.toExternalForm()));
        } catch (Exception e) {
            throw new IllegalStateException("Impossible de charger le XSD : " + xsdName, e);
        }
    }

    /**
     * Feeds the SAX events to the schema validator and remembers the element being processed, so an
     * error reported by the validator can be attributed to an element name.
     */
    private static class TrackingHandler extends DefaultHandler {
        private final ValidatorHandler target;
        private final Deque<String> stack = new ArrayDeque<>();

        TrackingHandler(ValidatorHandler target) {
            this.target = target;
        }

        String current() {
            return stack.isEmpty() ? "(document)" : stack.peek();
        }

        @Override
        public void setDocumentLocator(Locator locator) {
            target.setDocumentLocator(locator);
        }

        @Override
        public void startDocument() throws SAXException {
            target.startDocument();
        }

        @Override
        public void endDocument() throws SAXException {
            target.endDocument();
        }

        @Override
        public void startPrefixMapping(String prefix, String uri) throws SAXException {
            target.startPrefixMapping(prefix, uri);
        }

        @Override
        public void endPrefixMapping(String prefix) throws SAXException {
            target.endPrefixMapping(prefix);
        }

        @Override
        public void startElement(String uri, String localName, String qName, Attributes atts) throws SAXException {
            stack.push(localName == null || localName.isEmpty() ? qName : localName);
            target.startElement(uri, localName, qName, atts);
        }

        @Override
        public void endElement(String uri, String localName, String qName) throws SAXException {
            target.endElement(uri, localName, qName);
            stack.pop();
        }

        @Override
        public void characters(char[] ch, int start, int length) throws SAXException {
            target.characters(ch, start, length);
        }

        @Override
        public void ignorableWhitespace(char[] ch, int start, int length) throws SAXException {
            target.ignorableWhitespace(ch, start, length);
        }
    }

    /** Prefixes the (technical) schema message with a French explanation. */
    private static String frenchXsdMessage(String message) {
        String msg = message == null ? "" : message;
        String code = msg.contains(":") ? msg.substring(0, msg.indexOf(':')).trim() : "";
        String label;
        if (code.startsWith("cvc-complex-type.4")) {
            label = "Attribut obligatoire manquant";
        } else if (code.startsWith("cvc-complex-type.3.2.2")) {
            label = "Attribut non autorisé";
        } else if (code.startsWith("cvc-complex-type.2.4") || code.startsWith("cvc-complex-type.2.3")
                || code.startsWith("cvc-complex-type.2.1")) {
            label = "Élément inattendu ou manquant";
        } else if (code.startsWith("cvc-elt")) {
            label = "Élément inconnu";
        } else if (code.startsWith("cvc-")) {
            label = "Valeur invalide";
        } else {
            label = "Document non conforme au schéma XSD";
        }
        return label + " (" + msg + ")";
    }

    // ── Steps 3-4: plan building with referential integrity ──────────────────

    private void planReferentiels(ReferentielsDoc doc, LineIndex lines, Plan plan, Report report) {
        // Varietes (key: nom)
        Map<String, Variete> varietes = new HashMap<>();
        for (Variete v : varieteRepository.findAll()) varietes.putIfAbsent(key(v.getNom()), v);
        for (ReferentielsDoc.VarieteItem item : doc.getVarietes()) {
            Variete v = varietes.get(key(item.getNom()));
            if (v == null) {
                v = new Variete();
                v.setId(Ids.newId());
                v.setNom(item.getNom().trim());
                v.setActif(true);
                varietes.put(key(item.getNom()), v);
                report.crees++;
            } else {
                report.misAJour++;
            }
            if (item.getDescription() != null) v.setDescription(item.getDescription());
            plan.add(v);
        }

        // Vergers (key: agriculteurEmail + nom)
        Map<String, Utilisateur> users = usersByEmail();
        Map<String, Verger> vergers = vergersByOwnerAndName();
        List<ReferentielsDoc.VergerItem> vergerItems = doc.getVergers();
        for (int i = 0; i < vergerItems.size(); i++) {
            ReferentielsDoc.VergerItem item = vergerItems.get(i);
            int ligne = lines.line("verger", i);
            Utilisateur owner = users.get(key(item.getAgriculteurEmail()));
            if (owner == null) {
                report.rejeter(ligne, "verger", "agriculteurEmail inconnu : " + item.getAgriculteurEmail());
                continue;
            }
            Variete variete = varietes.get(key(item.getVarieteNom()));
            if (variete == null) {
                report.rejeter(ligne, "verger", "varieteNom inconnue : " + item.getVarieteNom());
                continue;
            }
            String k = owner.getId() + "|" + key(item.getNom());
            Verger v = vergers.get(k);
            if (v == null) {
                v = new Verger();
                v.setId(Ids.newId());
                v.setAgriculteurId(owner.getId());
                v.setNom(item.getNom().trim());
                v.setStatut("A_RECOLTER");
                v.setMaturite("VERTE");
                vergers.put(k, v);
                report.crees++;
            } else {
                report.misAJour++;
            }
            v.setParcelle(item.getParcelle().trim());
            v.setVarieteId(variete.getId());
            v.setSuperficieHa(item.getSuperficieHa());
            v.setLatitude(item.getLatitude());
            v.setLongitude(item.getLongitude());
            plan.add(v);
        }

        // Ouvriers (key: nom + telephone)
        Map<String, OuvrierSaisonnier> ouvriers = new HashMap<>();
        for (OuvrierSaisonnier o : ouvrierRepository.findAll()) {
            ouvriers.putIfAbsent(key(o.getNom()) + "|" + key(o.getTelephone()), o);
        }
        for (ReferentielsDoc.OuvrierItem item : doc.getOuvriers()) {
            String k = key(item.getNom()) + "|" + key(item.getTelephone());
            OuvrierSaisonnier o = ouvriers.get(k);
            if (o == null) {
                o = new OuvrierSaisonnier();
                o.setId(Ids.newId());
                o.setNom(item.getNom().trim());
                o.setTelephone(item.getTelephone().trim());
                o.setDisponible(true);
                ouvriers.put(k, o);
                report.crees++;
            } else {
                report.misAJour++;
            }
            plan.add(o);
        }

        // Tracteurs (key: immatriculation)
        Map<String, Tracteur> tracteurs = new HashMap<>();
        for (Tracteur t : tracteurRepository.findAll()) tracteurs.putIfAbsent(key(t.getImmatriculation()), t);
        for (ReferentielsDoc.TracteurItem item : doc.getTracteurs()) {
            String k = key(item.getImmatriculation());
            Tracteur t = tracteurs.get(k);
            if (t == null) {
                t = new Tracteur();
                t.setId(Ids.newId());
                t.setImmatriculation(item.getImmatriculation().trim());
                t.setDisponible(true);
                tracteurs.put(k, t);
                report.crees++;
            } else {
                report.misAJour++;
            }
            t.setEtat(item.getEtat());
            plan.add(t);
        }

        // Bennes (key: code)
        Map<String, Benne> bennes = new HashMap<>();
        for (Benne b : benneRepository.findAll()) bennes.putIfAbsent(key(b.getCode()), b);
        for (ReferentielsDoc.BenneItem item : doc.getBennes()) {
            String k = key(item.getCode());
            Benne b = bennes.get(k);
            if (b == null) {
                b = new Benne();
                b.setId(Ids.newId());
                b.setCode(item.getCode().trim());
                b.setDisponible(true);
                bennes.put(k, b);
                report.crees++;
            } else {
                report.misAJour++;
            }
            b.setCapaciteKg(item.getCapaciteKg());
            b.setEtat(item.getEtat());
            plan.add(b);
        }

        // Pressoirs (key: nom); per-day overrides are left untouched
        Map<String, Pressoir> pressoirs = pressoirsByName();
        for (ReferentielsDoc.PressoirItem item : doc.getPressoirs()) {
            String k = key(item.getNom());
            Pressoir p = pressoirs.get(k);
            if (p == null) {
                p = new Pressoir();
                p.setId(Ids.newId());
                p.setNom(item.getNom().trim());
                pressoirs.put(k, p);
                report.crees++;
            } else {
                report.misAJour++;
            }
            p.setLatitude(item.getLatitude());
            p.setLongitude(item.getLongitude());
            p.setCapaciteParDefautKg(item.getCapaciteParDefautKg());
            plan.add(p);
        }
    }

    private void planDynamiques(DonneesDynamiquesDoc doc, LineIndex lines, Plan plan, Report report) {
        // Meteo (key: date + zone)
        Map<String, MeteoReleve> releves = new HashMap<>();
        for (MeteoReleve m : meteoReleveRepository.findAll()) {
            releves.putIfAbsent(m.getDate() + "|" + key(m.getZone()), m);
        }
        for (DonneesDynamiquesDoc.MeteoItem item : doc.getMeteos()) {
            String k = item.getDate() + "|" + key(item.getZone());
            MeteoReleve m = releves.get(k);
            if (m == null) {
                m = new MeteoReleve();
                m.setId(Ids.newId());
                m.setDate(item.getDate());
                m.setZone(item.getZone() == null || item.getZone().isBlank() ? null : item.getZone().trim());
                releves.put(k, m);
                report.crees++;
            } else {
                report.misAJour++;
            }
            m.setPluieMm(item.getPluieMm());
            m.setTemperatureC(item.getTemperatureC());
            m.setRisque(item.getRisque());
            plan.add(m);
        }

        // Maturite: updates the maturity of an existing verger
        Map<String, Utilisateur> users = usersByEmail();
        Map<String, Verger> vergers = vergersByOwnerAndName();
        List<DonneesDynamiquesDoc.MaturiteItem> maturites = doc.getMaturites();
        for (int i = 0; i < maturites.size(); i++) {
            DonneesDynamiquesDoc.MaturiteItem item = maturites.get(i);
            int ligne = lines.line("maturite", i);
            Utilisateur owner = users.get(key(item.getAgriculteurEmail()));
            if (owner == null) {
                report.rejeter(ligne, "maturite", "agriculteurEmail inconnu : " + item.getAgriculteurEmail());
                continue;
            }
            Verger v = vergers.get(owner.getId() + "|" + key(item.getVergerNom()));
            if (v == null) {
                report.rejeter(ligne, "maturite", "vergerNom inconnu pour cet agriculteur : " + item.getVergerNom());
                continue;
            }
            v.setMaturite(item.getNiveau());
            report.misAJour++;
            plan.add(v);
        }

        // Capacite: creates or replaces a per-day override of a pressoir
        Map<String, Pressoir> pressoirs = pressoirsByName();
        List<DonneesDynamiquesDoc.CapaciteItem> capacites = doc.getCapacites();
        for (int i = 0; i < capacites.size(); i++) {
            DonneesDynamiquesDoc.CapaciteItem item = capacites.get(i);
            Pressoir p = pressoirs.get(key(item.getPressoirNom()));
            if (p == null) {
                report.rejeter(lines.line("capacite", i), "capacite", "pressoirNom inconnu : " + item.getPressoirNom());
                continue;
            }
            if (p.getCapacites() == null) p.setCapacites(new ArrayList<>());
            Pressoir.Capacite existing = p.getCapacites().stream()
                    .filter(c -> item.getDate().equals(c.getDate())).findFirst().orElse(null);
            if (existing != null) {
                existing.setKg(item.getKg());
                report.misAJour++;
            } else {
                p.getCapacites().add(new Pressoir.Capacite(item.getDate(), item.getKg()));
                p.getCapacites().sort(Comparator.comparing(Pressoir.Capacite::getDate));
                report.crees++;
            }
            plan.add(p);
        }
    }

    private Map<String, Utilisateur> usersByEmail() {
        Map<String, Utilisateur> users = new HashMap<>();
        for (Utilisateur u : utilisateurRepository.findAll()) users.putIfAbsent(key(u.getEmail()), u);
        return users;
    }

    private Map<String, Verger> vergersByOwnerAndName() {
        Map<String, Verger> vergers = new HashMap<>();
        for (Verger v : vergerRepository.findAll()) {
            vergers.putIfAbsent(v.getAgriculteurId() + "|" + key(v.getNom()), v);
        }
        return vergers;
    }

    private Map<String, Pressoir> pressoirsByName() {
        Map<String, Pressoir> pressoirs = new HashMap<>();
        for (Pressoir p : pressoirRepository.findAll()) pressoirs.putIfAbsent(key(p.getNom()), p);
        return pressoirs;
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    /** Normalised business key: trimmed, case-insensitive; null → "". */
    private static String key(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }

    /** Removes characters XML cannot carry and bounds the length of a message. */
    private static String clean(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(Math.min(s.length(), MAX_MESSAGE));
        for (int i = 0; i < s.length() && sb.length() < MAX_MESSAGE; i++) {
            char c = s.charAt(i);
            boolean valid = c == '\t' || c == '\n' || c == '\r'
                    || (c >= 0x20 && c <= 0xD7FF) || (c >= 0xE000 && c <= 0xFFFD);
            sb.append(valid ? c : '?');
        }
        return sb.toString();
    }

    /** Counters and problems of one import run. */
    private static class Report {
        int crees;
        int misAJour;
        int rejetes;
        final List<ImportLog.Erreur> erreurs = new ArrayList<>();

        /** A record skipped because of a referential problem: the import goes on. */
        void rejeter(int ligne, String element, String message) {
            rejetes++;
            erreur(ligne, element, message);
        }

        void erreur(int ligne, String element, String message) {
            if (erreurs.size() < MAX_ERREURS) {
                erreurs.add(new ImportLog.Erreur(ligne, element, clean(message)));
            }
        }
    }

    /** Entities to write, each once, in order. */
    private static class Plan {
        final List<Object> entities = new ArrayList<>();
        private final Set<Object> seen = Collections.newSetFromMap(new IdentityHashMap<>());

        void add(Object entity) {
            if (seen.add(entity)) entities.add(entity);
        }
    }
}
