package com.oliveconnect.controller;

import com.oliveconnect.service.VergerService;
import com.oliveconnect.view.VarieteViewList;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/varietes")
public class VarieteController {

    private final VergerService service;

    public VarieteController(VergerService service) {
        this.service = service;
    }

    /** Any authenticated user: active varieties only. */
    @GetMapping(produces = MediaType.APPLICATION_XML_VALUE)
    public VarieteViewList list() {
        return service.listVarietes();
    }
}
