package com.oliveconnect.repository;

import com.oliveconnect.model.Recolte;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
public class RecolteRepository extends XmlRepository<Recolte> {

    private static final Set<String> ACTIVE =
            Set.of("DECLAREE", "COMPLEMENT_DEMANDE", "VALIDEE", "PLANIFIEE", "EN_COURS");

    public RecolteRepository(XmlStore store) {
        super(store, Recolte.class);
    }

    public List<Recolte> findByAgriculteurId(String agriculteurId) {
        return findAll().stream()
                .filter(r -> agriculteurId != null && agriculteurId.equals(r.getAgriculteurId()))
                .collect(Collectors.toList());
    }

    public List<Recolte> findByVergerId(String vergerId) {
        return findAll().stream()
                .filter(r -> vergerId != null && vergerId.equals(r.getVergerId()))
                .collect(Collectors.toList());
    }

    public Optional<Recolte> findActiveForVerger(String vergerId) {
        return findByVergerId(vergerId).stream()
                .filter(r -> ACTIVE.contains(r.getStatut()))
                .findFirst();
    }

    public boolean existsActiveForVerger(String vergerId) {
        return findActiveForVerger(vergerId).isPresent();
    }
}
