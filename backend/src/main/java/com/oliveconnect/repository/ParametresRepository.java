package com.oliveconnect.repository;

import com.oliveconnect.model.Parametres;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class ParametresRepository extends XmlRepository<Parametres> {

    private static final String SINGLETON_ID = "main";

    public ParametresRepository(XmlStore store) {
        super(store, Parametres.class);
    }

    public Optional<Parametres> findMain() {
        return findById(SINGLETON_ID);
    }
}
