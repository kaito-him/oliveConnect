package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.service.DashboardService;
import com.oliveconnect.view.DashboardView;
import org.springframework.web.bind.annotation.*;

@RestController
@RequireRole({Role.RESPONSABLE_COLLECTE, Role.RESPONSABLE_LOGISTIQUE, Role.ADMINISTRATEUR})
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping(value = "/dashboard", produces = "application/xml")
    public DashboardView getDashboard(
        @RequestParam(required = false) String debut,
        @RequestParam(required = false) String fin
    ) {
        return dashboardService.getDashboard(debut, fin);
    }
}
