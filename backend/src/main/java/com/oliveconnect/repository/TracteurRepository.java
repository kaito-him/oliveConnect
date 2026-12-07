package com.oliveconnect.repository;

import com.oliveconnect.model.Tracteur;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

@Repository
public class TracteurRepository extends XmlRepository<Tracteur> {

    public TracteurRepository(XmlStore store) {
        super(store, Tracteur.class);
    }
}
