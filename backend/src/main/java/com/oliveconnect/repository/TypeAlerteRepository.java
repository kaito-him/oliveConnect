package com.oliveconnect.repository;

import com.oliveconnect.model.TypeAlerte;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class TypeAlerteRepository extends XmlRepository<TypeAlerte> {

    public TypeAlerteRepository(XmlStore store) {
        super(store, TypeAlerte.class);
    }

    public Optional<TypeAlerte> findByCode(String code) {
        return findAll().stream()
                .filter(t -> code != null && code.equals(t.getCode()))
                .findFirst();
    }
}
