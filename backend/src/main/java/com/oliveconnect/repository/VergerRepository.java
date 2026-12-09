package com.oliveconnect.repository;

import com.oliveconnect.model.Verger;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class VergerRepository extends XmlRepository<Verger> {

    public VergerRepository(XmlStore store) {
        super(store, Verger.class);
    }

    public List<Verger> findByAgriculteurId(String agriculteurId) {
        return findAll().stream()
                .filter(v -> agriculteurId != null && agriculteurId.equals(v.getAgriculteurId()))
                .collect(Collectors.toList());
    }
}
