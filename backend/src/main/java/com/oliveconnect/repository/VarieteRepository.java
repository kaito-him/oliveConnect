package com.oliveconnect.repository;

import com.oliveconnect.model.Variete;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class VarieteRepository extends XmlRepository<Variete> {

    public VarieteRepository(XmlStore store) {
        super(store, Variete.class);
    }

    public List<Variete> findActives() {
        return findAll().stream().filter(Variete::isActif).collect(Collectors.toList());
    }
}
