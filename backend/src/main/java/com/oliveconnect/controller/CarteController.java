package com.oliveconnect.controller;

import com.oliveconnect.common.Public;
import com.oliveconnect.service.CarteService;
import com.oliveconnect.view.CarteDetailView;
import com.oliveconnect.view.CartePublicView;
import org.springframework.web.bind.annotation.*;

@RestController
public class CarteController {

    private final CarteService carteService;

    public CarteController(CarteService carteService) {
        this.carteService = carteService;
    }

    @GetMapping(value = "/public/carte", produces = "application/xml")
    @Public
    public CartePublicView getPublicCarte() {
        return carteService.getPublicCarte();
    }

    @GetMapping(value = "/carte", produces = "application/xml")
    public CarteDetailView getDetailCarte() {
        return carteService.getDetailCarte();
    }
}
