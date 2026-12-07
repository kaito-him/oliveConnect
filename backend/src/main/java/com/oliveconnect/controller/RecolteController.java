package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.DecisionRequest;
import com.oliveconnect.model.Recolte;
import com.oliveconnect.service.RecolteService;
import com.oliveconnect.view.RecolteView;
import com.oliveconnect.view.RecolteViewList;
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
@RequestMapping("/recoltes")
public class RecolteController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final RecolteService service;
    private final XmlMapper xmlMapper;

    public RecolteController(RecolteService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    @RequireRole(Role.AGRICULTEUR)
    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<RecolteView> declarer(@RequestBody String xml) {
        Recolte req = xmlMapper.parseAndValidate(xml, Recolte.class, "recolte.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.declarer(req));
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(produces = XML)
    public RecolteViewList list(@RequestParam(required = false) String vergerId,
                                @RequestParam(required = false) String statut,
                                @RequestParam(required = false) String tri) {
        return service.list(vergerId, statut, tri);
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}", produces = XML)
    public RecolteView get(@PathVariable String id) {
        return service.get(id);
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}/xml", produces = XML)
    public String archivedXml(@PathVariable String id) {
        return service.getArchivedXml(id);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/valider", produces = XML)
    public RecolteView valider(@PathVariable String id) {
        return service.valider(id);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/refuser", consumes = XML, produces = XML)
    public RecolteView refuser(@PathVariable String id, @RequestBody String xml) {
        DecisionRequest body = xmlMapper.parseAndValidate(xml, DecisionRequest.class, "decision.xsd");
        return service.refuser(id, body);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/demander-complement", consumes = XML, produces = XML)
    public RecolteView demanderComplement(@PathVariable String id, @RequestBody String xml) {
        DecisionRequest body = xmlMapper.parseAndValidate(xml, DecisionRequest.class, "decision.xsd");
        return service.demanderComplement(id, body);
    }
}
