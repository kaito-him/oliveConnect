package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.CompteRequest;
import com.oliveconnect.service.UtilisateurService;
import com.oliveconnect.view.UtilisateurView;
import com.oliveconnect.view.UtilisateurViewList;
import com.oliveconnect.xml.XmlMapper;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/utilisateurs")
@RequireRole(Role.ADMINISTRATEUR)
public class UtilisateurController {

    /** Optional body of /valider: <decision><role>…</role></decision>. */
    @XmlRootElement(name = "decision")
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Decision {
        private String role;

        public Decision() {}

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final UtilisateurService service;
    private final XmlMapper xmlMapper;

    public UtilisateurController(UtilisateurService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    @GetMapping(produces = XML)
    public UtilisateurViewList list(@RequestParam(required = false) String statut,
                                    @RequestParam(required = false) String role,
                                    @RequestParam(required = false) String q) {
        return service.list(statut, role, q);
    }

    @GetMapping(value = "/{id}", produces = XML)
    public UtilisateurView get(@PathVariable String id) {
        return service.get(id);
    }

    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<UtilisateurView> create(@RequestBody String xml) {
        CompteRequest req = xmlMapper.parseAndValidate(xml, CompteRequest.class, "compte.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PutMapping(value = "/{id}", consumes = XML, produces = XML)
    public UtilisateurView update(@PathVariable String id, @RequestBody String xml) {
        CompteRequest req = xmlMapper.parseAndValidate(xml, CompteRequest.class, "compte.xsd");
        return service.update(id, req);
    }

    @PostMapping(value = "/{id}/valider", produces = XML)
    public UtilisateurView valider(@PathVariable String id,
                                   @RequestBody(required = false) String xml) {
        String role = null;
        if (xml != null && !xml.isBlank()) {
            role = xmlMapper.parseAndValidate(xml, Decision.class, "compte.xsd").getRole();
        }
        return service.valider(id, role);
    }

    @PostMapping(value = "/{id}/refuser", produces = XML)
    public UtilisateurView refuser(@PathVariable String id) {
        return service.refuser(id);
    }

    @PostMapping(value = "/{id}/desactiver", produces = XML)
    public UtilisateurView desactiver(@PathVariable String id) {
        return service.desactiver(id);
    }

    @PostMapping(value = "/{id}/reactiver", produces = XML)
    public UtilisateurView reactiver(@PathVariable String id) {
        return service.reactiver(id);
    }
}
