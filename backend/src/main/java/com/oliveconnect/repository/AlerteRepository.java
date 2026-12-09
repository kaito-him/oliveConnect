package com.oliveconnect.repository;

import com.oliveconnect.model.Alerte;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class AlerteRepository extends XmlRepository<Alerte> {

    public AlerteRepository(XmlStore store) {
        super(store, Alerte.class);
    }

    public List<Alerte> findByAgriculteurId(String agriculteurId) {
        return findAll().stream()
                .filter(a -> agriculteurId != null && agriculteurId.equals(a.getAgriculteurId()))
                .collect(Collectors.toList());
    }

    public List<Alerte> findByStatut(String statut) {
        return findAll().stream()
                .filter(a -> statut != null && statut.equals(a.getStatut()))
                .collect(Collectors.toList());
    }
}
