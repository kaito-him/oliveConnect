package com.oliveconnect.controller;

import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.TypeAlerte;
import com.oliveconnect.repository.TypeAlerteRepository;
import com.oliveconnect.view.TypeAlerteList;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/types-alerte")
public class TypeAlerteController {

    private final TypeAlerteRepository typeAlerteRepository;

    public TypeAlerteController(TypeAlerteRepository typeAlerteRepository) {
        this.typeAlerteRepository = typeAlerteRepository;
    }

    @RequireRole({Role.AGRICULTEUR, Role.RESPONSABLE_COLLECTE, Role.CHEF_EQUIPE,
            Role.RESPONSABLE_LOGISTIQUE, Role.RESPONSABLE_PRESSOIR, Role.ADMINISTRATEUR})
    @GetMapping(produces = MediaType.APPLICATION_XML_VALUE)
    public TypeAlerteList list() {
        List<TypeAlerte> actifs = typeAlerteRepository.findAll().stream()
                .filter(TypeAlerte::isActif)
                .collect(Collectors.toList());
        return new TypeAlerteList(actifs);
    }
}
