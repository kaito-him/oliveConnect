package com.oliveconnect.repository;

import com.oliveconnect.model.Historique;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class HistoriqueRepository extends XmlRepository<Historique> {

    public HistoriqueRepository(XmlStore store) {
        super(store, Historique.class);
    }

    public List<Historique> findByObjetId(String objetId) {
        return findAll().stream()
                .filter(h -> objetId != null && objetId.equals(h.getObjetId()))
                .collect(Collectors.toList());
    }
}
