package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Alerte;
import com.oliveconnect.model.TraitementRequest;
import com.oliveconnect.service.AlerteService;
import com.oliveconnect.view.AlerteView;
import com.oliveconnect.view.AlerteViewList;
import com.oliveconnect.xml.XmlMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/alertes")
public class AlerteController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final AlerteService service;
    private final XmlMapper xmlMapper;

    public AlerteController(AlerteService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    @RequireRole(Role.AGRICULTEUR)
    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<AlerteView> signaler(@RequestBody String xml) {
        Alerte req = xmlMapper.parseAndValidate(xml, Alerte.class, "alerte.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.signaler(req));
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.ADMINISTRATEUR})
    @GetMapping(produces = XML)
    public AlerteViewList list(@RequestParam(required = false) String statut) {
        return service.list(statut);
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}", produces = XML)
    public AlerteView get(@PathVariable String id) {
        return service.get(id);
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}/xml", produces = XML)
    public String archivedXml(@PathVariable String id) {
        return service.getArchivedXml(id);
    }

    // ── Traitement (Prompt 13) ────────────────────────────────────────────────

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/prendre-en-charge", produces = XML)
    public AlerteView prendreEnCharge(@PathVariable String id) {
        return service.prendreEnCharge(id);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/cloturer", consumes = XML, produces = XML)
    public AlerteView cloturer(@PathVariable String id, @RequestBody String xml) {
        TraitementRequest req = xmlMapper.parseAndValidate(xml, TraitementRequest.class, "traitement.xsd");
        return service.cloturer(id, req);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/rejeter", consumes = XML, produces = XML)
    public AlerteView rejeter(@PathVariable String id, @RequestBody String xml) {
        TraitementRequest req = xmlMapper.parseAndValidate(xml, TraitementRequest.class, "traitement.xsd");
        return service.rejeter(id, req);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/transformer-en-collecte-urgente", consumes = XML, produces = XML)
    public AlerteView transformerEnCollecteUrgente(@PathVariable String id, @RequestBody String xml) {
        TraitementRequest req = xmlMapper.parseAndValidate(xml, TraitementRequest.class, "traitement.xsd");
        return service.transformerEnCollecteUrgente(id, req);
    }
}
