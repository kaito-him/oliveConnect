package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.model.MeteoReleve;
import com.oliveconnect.model.xmlimport.DonneesDynamiquesDoc;
import com.oliveconnect.model.xmlimport.ReferentielsDoc;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.MeteoReleveRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.PressoirRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.JAXBException;
import jakarta.xml.bind.Marshaller;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.StringWriter;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Map;

/** Generates the import documents from the database (they validate against the same XSD). */
@Service
public class XmlExportService {

    private final VarieteRepository varieteRepository;
    private final VergerRepository vergerRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;
    private final PressoirRepository pressoirRepository;
    private final MeteoReleveRepository meteoReleveRepository;

    public XmlExportService(VarieteRepository varieteRepository,
                            VergerRepository vergerRepository,
                            UtilisateurRepository utilisateurRepository,
                            OuvrierRepository ouvrierRepository,
                            TracteurRepository tracteurRepository,
                            BenneRepository benneRepository,
                            PressoirRepository pressoirRepository,
                            MeteoReleveRepository meteoReleveRepository) {
        this.varieteRepository = varieteRepository;
        this.vergerRepository = vergerRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
        this.pressoirRepository = pressoirRepository;
        this.meteoReleveRepository = meteoReleveRepository;
    }

    /** @param type REFERENTIELS or DYNAMIQUES */
    public String export(String type) {
        if (XmlImportService.REFERENTIELS.equals(type)) return marshal(referentiels());
        if (XmlImportService.DYNAMIQUES.equals(type)) return marshal(dynamiques());
        throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                "Type d'export inconnu (REFERENTIELS ou DYNAMIQUES)");
    }

    private ReferentielsDoc referentiels() {
        ReferentielsDoc doc = new ReferentielsDoc();

        Map<String, String> varieteNames = new HashMap<>();
        for (Variete v : varieteRepository.findAll()) {
            varieteNames.put(v.getId(), v.getNom());
            ReferentielsDoc.VarieteItem item = new ReferentielsDoc.VarieteItem();
            item.setNom(v.getNom());
            item.setDescription(v.getDescription());
            doc.getVarietes().add(item);
        }
        doc.getVarietes().sort(Comparator.comparing(ReferentielsDoc.VarieteItem::getNom, String.CASE_INSENSITIVE_ORDER));

        Map<String, String> emails = new HashMap<>();
        for (Utilisateur u : utilisateurRepository.findAll()) emails.put(u.getId(), u.getEmail());
        for (Verger v : vergerRepository.findAll()) {
            String email = emails.get(v.getAgriculteurId());
            String varieteNom = varieteNames.get(v.getVarieteId());
            if (email == null || varieteNom == null) continue; // cannot be expressed with business keys
            ReferentielsDoc.VergerItem item = new ReferentielsDoc.VergerItem();
            item.setAgriculteurEmail(email);
            item.setNom(v.getNom());
            item.setParcelle(v.getParcelle());
            item.setVarieteNom(varieteNom);
            item.setSuperficieHa(v.getSuperficieHa());
            item.setLatitude(v.getLatitude());
            item.setLongitude(v.getLongitude());
            doc.getVergers().add(item);
        }

        for (OuvrierSaisonnier o : ouvrierRepository.findAll()) {
            ReferentielsDoc.OuvrierItem item = new ReferentielsDoc.OuvrierItem();
            item.setNom(o.getNom());
            item.setTelephone(o.getTelephone());
            doc.getOuvriers().add(item);
        }
        for (Tracteur t : tracteurRepository.findAll()) {
            ReferentielsDoc.TracteurItem item = new ReferentielsDoc.TracteurItem();
            item.setImmatriculation(t.getImmatriculation());
            item.setEtat(t.getEtat());
            doc.getTracteurs().add(item);
        }
        for (Benne b : benneRepository.findAll()) {
            ReferentielsDoc.BenneItem item = new ReferentielsDoc.BenneItem();
            item.setCode(b.getCode());
            item.setCapaciteKg(b.getCapaciteKg());
            item.setEtat(b.getEtat());
            doc.getBennes().add(item);
        }
        for (Pressoir p : pressoirRepository.findAll()) {
            ReferentielsDoc.PressoirItem item = new ReferentielsDoc.PressoirItem();
            item.setNom(p.getNom());
            item.setLatitude(p.getLatitude());
            item.setLongitude(p.getLongitude());
            item.setCapaciteParDefautKg(p.getCapaciteParDefautKg());
            doc.getPressoirs().add(item);
        }
        return doc;
    }

    private DonneesDynamiquesDoc dynamiques() {
        DonneesDynamiquesDoc doc = new DonneesDynamiquesDoc();

        for (MeteoReleve m : meteoReleveRepository.findAll()) {
            DonneesDynamiquesDoc.MeteoItem item = new DonneesDynamiquesDoc.MeteoItem();
            item.setDate(m.getDate());
            item.setZone(m.getZone());
            item.setPluieMm(m.getPluieMm());
            item.setTemperatureC(m.getTemperatureC());
            item.setRisque(m.getRisque());
            doc.getMeteos().add(item);
        }

        // The maturity has no date of its own: the export date is used.
        String today = Dates.todayIso();
        Map<String, String> emails = new HashMap<>();
        for (Utilisateur u : utilisateurRepository.findAll()) emails.put(u.getId(), u.getEmail());
        for (Verger v : vergerRepository.findAll()) {
            String email = emails.get(v.getAgriculteurId());
            if (email == null || v.getMaturite() == null) continue;
            DonneesDynamiquesDoc.MaturiteItem item = new DonneesDynamiquesDoc.MaturiteItem();
            item.setAgriculteurEmail(email);
            item.setVergerNom(v.getNom());
            item.setNiveau(v.getMaturite());
            item.setDate(today);
            doc.getMaturites().add(item);
        }

        for (Pressoir p : pressoirRepository.findAll()) {
            for (Pressoir.Capacite c : p.getCapacites()) {
                DonneesDynamiquesDoc.CapaciteItem item = new DonneesDynamiquesDoc.CapaciteItem();
                item.setPressoirNom(p.getNom());
                item.setDate(c.getDate());
                item.setKg(c.getKg());
                doc.getCapacites().add(item);
            }
        }
        return doc;
    }

    /** Indented output, so line numbers in an import report point to readable lines. */
    private String marshal(Object doc) {
        try {
            Marshaller marshaller = JAXBContext.newInstance(doc.getClass()).createMarshaller();
            marshaller.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, true);
            marshaller.setProperty(Marshaller.JAXB_ENCODING, "UTF-8");
            StringWriter sw = new StringWriter();
            marshaller.marshal(doc, sw);
            return sw.toString();
        } catch (JAXBException e) {
            throw new RuntimeException("Erreur de sérialisation XML", e);
        }
    }
}
