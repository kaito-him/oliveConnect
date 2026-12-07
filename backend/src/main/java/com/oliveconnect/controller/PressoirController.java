package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Pressoir;
import com.oliveconnect.service.PressoirService;
import com.oliveconnect.view.PressoirView;
import com.oliveconnect.view.PressoirViewList;
import com.oliveconnect.xml.XmlMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pressoirs")
public class PressoirController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final PressoirService service;
    private final XmlMapper xmlMapper;

    public PressoirController(PressoirService service, XmlMapper xmlMapper) {
        this.service = service;
        this.xmlMapper = xmlMapper;
    }

    /** Every staff role; farmers are denied. */
    @RequireRole({Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE, Role.RESPONSABLE_LOGISTIQUE,
            Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @GetMapping(produces = XML)
    public PressoirViewList list() {
        return service.list();
    }

    @RequireRole({Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE, Role.RESPONSABLE_LOGISTIQUE,
            Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @GetMapping(value = "/{id}", produces = XML)
    public PressoirView get(@PathVariable String id) {
        return service.get(id);
    }

    @RequireRole({Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<PressoirView> create(@RequestBody String xml) {
        Pressoir req = xmlMapper.parseAndValidate(xml, Pressoir.class, "pressoir.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @RequireRole({Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @PutMapping(value = "/{id}", consumes = XML, produces = XML)
    public PressoirView update(@PathVariable String id, @RequestBody String xml) {
        Pressoir req = xmlMapper.parseAndValidate(xml, Pressoir.class, "pressoir.xsd");
        return service.update(id, req);
    }

    /** Body: {@code <capacite><kg>0</kg></capacite>} (0 = closed). The date comes from the URL. */
    @RequireRole({Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @PutMapping(value = "/{id}/capacites/{date}", consumes = XML, produces = XML)
    public PressoirView setCapacite(@PathVariable String id, @PathVariable String date,
                                    @RequestBody String xml) {
        Pressoir.Capacite req = xmlMapper.parseAndValidate(xml, Pressoir.Capacite.class, "pressoir.xsd");
        return service.setCapacite(id, date, req.getKg());
    }

    @RequireRole({Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @DeleteMapping(value = "/{id}/capacites/{date}", produces = XML)
    public PressoirView removeCapacite(@PathVariable String id, @PathVariable String date) {
        return service.removeCapacite(id, date);
    }
}
