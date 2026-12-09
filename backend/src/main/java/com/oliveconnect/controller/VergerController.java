package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Verger;
import com.oliveconnect.service.VergerService;
import com.oliveconnect.view.VergerView;
import com.oliveconnect.view.VergerViewList;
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
@RequestMapping("/vergers")
public class VergerController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final VergerService service;
    private final XmlMapper xmlMapper;

    public VergerController(VergerService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(produces = XML)
    public VergerViewList list() {
        return service.list();
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}", produces = XML)
    public VergerView get(@PathVariable String id) {
        return service.get(id);
    }

    @RequireRole(Role.AGRICULTEUR)
    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<VergerView> create(@RequestBody String xml) {
        Verger req = xmlMapper.parseAndValidate(xml, Verger.class, "verger.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @RequireRole(Role.AGRICULTEUR)
    @PutMapping(value = "/{id}", consumes = XML, produces = XML)
    public VergerView update(@PathVariable String id, @RequestBody String xml) {
        Verger req = xmlMapper.parseAndValidate(xml, Verger.class, "verger.xsd");
        return service.update(id, req);
    }
}
