package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.service.CalendrierService;
import com.oliveconnect.view.CalendrierView;
import org.springframework.web.bind.annotation.*;

@RestController
@RequireRole({Role.RESPONSABLE_COLLECTE, Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
public class CalendrierController {

    private final CalendrierService calendrierService;

    public CalendrierController(CalendrierService calendrierService) {
        this.calendrierService = calendrierService;
    }

    @GetMapping(value = "/calendrier", produces = "application/xml")
    public CalendrierView getCalendrier(
        @RequestParam String debut,
        @RequestParam String fin,
        @RequestParam(required = false) String type
    ) {
        return calendrierService.getCalendrier(debut, fin, type);
    }
}
