package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.service.RessourceService;
import com.oliveconnect.view.BenneList;
import com.oliveconnect.view.OuvrierList;
import com.oliveconnect.view.TracteurList;
import com.oliveconnect.xml.XmlMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/ressources")
public class RessourceController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final RessourceService service;
    private final XmlMapper xmlMapper;

    public RessourceController(RessourceService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    // ── Ouvriers ─────────────────────────────────────────────────────────────

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR, Role.RESPONSABLE_COLLECTE})
    @GetMapping(value = "/ouvriers", produces = XML)
    public OuvrierList listOuvriers() {
        return service.listOuvriers();
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PostMapping(value = "/ouvriers", consumes = XML, produces = XML)
    public ResponseEntity<OuvrierSaisonnier> createOuvrier(@RequestBody String xml) {
        OuvrierSaisonnier req = xmlMapper.parseAndValidate(xml, OuvrierSaisonnier.class, "ouvrier.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createOuvrier(req));
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PutMapping(value = "/ouvriers/{id}", consumes = XML, produces = XML)
    public OuvrierSaisonnier updateOuvrier(@PathVariable String id, @RequestBody String xml) {
        OuvrierSaisonnier req = xmlMapper.parseAndValidate(xml, OuvrierSaisonnier.class, "ouvrier.xsd");
        return service.updateOuvrier(id, req);
    }

    // ── Tracteurs ────────────────────────────────────────────────────────────

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR, Role.RESPONSABLE_COLLECTE})
    @GetMapping(value = "/tracteurs", produces = XML)
    public TracteurList listTracteurs() {
        return service.listTracteurs();
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PostMapping(value = "/tracteurs", consumes = XML, produces = XML)
    public ResponseEntity<Tracteur> createTracteur(@RequestBody String xml) {
        Tracteur req = xmlMapper.parseAndValidate(xml, Tracteur.class, "tracteur.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createTracteur(req));
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PutMapping(value = "/tracteurs/{id}", consumes = XML, produces = XML)
    public Tracteur updateTracteur(@PathVariable String id, @RequestBody String xml) {
        Tracteur req = xmlMapper.parseAndValidate(xml, Tracteur.class, "tracteur.xsd");
        return service.updateTracteur(id, req);
    }

    // ── Bennes ───────────────────────────────────────────────────────────────

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR, Role.RESPONSABLE_COLLECTE})
    @GetMapping(value = "/bennes", produces = XML)
    public BenneList listBennes() {
        return service.listBennes();
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PostMapping(value = "/bennes", consumes = XML, produces = XML)
    public ResponseEntity<Benne> createBenne(@RequestBody String xml) {
        Benne req = xmlMapper.parseAndValidate(xml, Benne.class, "benne.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createBenne(req));
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PutMapping(value = "/bennes/{id}", consumes = XML, produces = XML)
    public Benne updateBenne(@PathVariable String id, @RequestBody String xml) {
        Benne req = xmlMapper.parseAndValidate(xml, Benne.class, "benne.xsd");
        return service.updateBenne(id, req);
    }

    // ── Disponibilité (all three types) ──────────────────────────────────────

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PostMapping(value = "/{type}/{id}/desactiver", produces = XML)
    public ResponseEntity<Object> desactiver(@PathVariable String type, @PathVariable String id) {
        return ResponseEntity.ok(service.setDisponibilite(type, id, false));
    }

    @RequireRole({Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @PostMapping(value = "/{type}/{id}/activer", produces = XML)
    public ResponseEntity<Object> activer(@PathVariable String type, @PathVariable String id) {
        return ResponseEntity.ok(service.setDisponibilite(type, id, true));
    }
}
