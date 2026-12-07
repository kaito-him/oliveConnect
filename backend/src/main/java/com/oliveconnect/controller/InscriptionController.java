package com.oliveconnect.controller;

import com.oliveconnect.common.Public;
import com.oliveconnect.model.InscriptionRequest;
import com.oliveconnect.service.InscriptionService;
import com.oliveconnect.view.UtilisateurView;
import com.oliveconnect.xml.XmlMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class InscriptionController {

    private final InscriptionService inscriptionService;
    private final XmlMapper xmlMapper;

    public InscriptionController(InscriptionService inscriptionService, XmlMapper xmlMapper) {
        this.inscriptionService = inscriptionService;
        this.xmlMapper = xmlMapper;
    }

    @Public
    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_XML_VALUE,
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<UtilisateurView> register(@RequestBody String xml) {
        InscriptionRequest request = xmlMapper.parseAndValidate(xml, InscriptionRequest.class, "inscription.xsd");
        return ResponseEntity.status(HttpStatus.CREATED).body(inscriptionService.register(request));
    }
}
