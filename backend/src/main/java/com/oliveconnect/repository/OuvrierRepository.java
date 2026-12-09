package com.oliveconnect.repository;

import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

@Repository
public class OuvrierRepository extends XmlRepository<OuvrierSaisonnier> {

    public OuvrierRepository(XmlStore store) {
        super(store, OuvrierSaisonnier.class);
    }
}
