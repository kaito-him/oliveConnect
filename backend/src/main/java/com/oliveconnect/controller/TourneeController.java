package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.ProgressRequest;
import com.oliveconnect.model.PropositionRequest;
import com.oliveconnect.model.Tournee;
import com.oliveconnect.service.DisponibiliteService;
import com.oliveconnect.service.PlanificationService;
import com.oliveconnect.service.TourneeService;
import com.oliveconnect.view.DisponibilitesView;
import com.oliveconnect.view.PropositionView;
import com.oliveconnect.view.TourneeView;
import com.oliveconnect.view.TourneeViewList;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/tournees")
public class TourneeController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final TourneeService tourneeService;
    private final PlanificationService planificationService;
    private final DisponibiliteService disponibiliteService;
    private final XmlMapper xmlMapper;

    public TourneeController(TourneeService tourneeService,
                             PlanificationService planificationService,
                             DisponibiliteService disponibiliteService,
                             XmlMapper xmlMapper) {
        this.tourneeService = tourneeService;
        this.planificationService = planificationService;
        this.disponibiliteService = disponibiliteService;
        this.xmlMapper = xmlMapper;
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/proposition", consumes = XML, produces = XML)
    public PropositionView proposition(@RequestBody String xml,
                                       @RequestParam(required = false) String date) {
        PropositionRequest req = xmlMapper.parseAndValidate(xml, PropositionRequest.class, "propositionRequest.xsd");
        return planificationService.proposer(req.getRecolteIds(), date);
    }

    @RequireRole({Role.RESPONSABLE_COLLECTE, Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(value = "/disponibilites", produces = XML)
    public DisponibilitesView disponibilites(@RequestParam(required = false) String date,
                                             @RequestParam(required = false) String creneau) {
        return disponibiliteService.get(date, creneau);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(consumes = XML, produces = XML)
    public ResponseEntity<TourneeView> creer(@RequestBody String xml) {
        Tournee req = xmlMapper.parseAndValidate(xml, Tournee.class, "tournee.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(tourneeService.creer(req));
    }

    @RequireRole({Role.RESPONSABLE_COLLECTE, Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
    @GetMapping(produces = XML)
    public TourneeViewList list(@RequestParam(required = false) String statut,
                                @RequestParam(required = false) String date) {
        return tourneeService.list(statut, date);
    }

    @RequireRole({Role.RESPONSABLE_COLLECTE, Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR, Role.CHEF_EQUIPE})
    @GetMapping(value = "/{id}", produces = XML)
    public TourneeView get(@PathVariable String id) {
        return tourneeService.get(id);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @PostMapping(value = "/{id}/annuler", produces = XML)
    public TourneeView annuler(@PathVariable String id) {
        return tourneeService.annuler(id);
    }

    @RequireRole(Role.RESPONSABLE_COLLECTE)
    @DeleteMapping(value = "/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable String id) {
        tourneeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    /** CHEF_EQUIPE: list own tournées (all statuts). */
    @RequireRole(Role.CHEF_EQUIPE)
    @GetMapping(value = "/chef/mes-tournees", produces = XML)
    public TourneeViewList mesTournees() {
        return tourneeService.listForChef();
    }

    /** CHEF_EQUIPE: update advancement, quantities and étape statuts on an assigned tournée. */
    @RequireRole(Role.CHEF_EQUIPE)
    @PutMapping(value = "/{id}/progress", consumes = XML, produces = XML)
    public TourneeView mettreAJourProgress(@PathVariable String id, @RequestBody String xml) {
        ProgressRequest req = xmlMapper.parseAndValidate(xml, ProgressRequest.class, "progressRequest.xsd");
        return tourneeService.mettreAJourProgress(id, req);
    }
}
