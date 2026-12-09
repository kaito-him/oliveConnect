package com.oliveconnect.repository;

import com.oliveconnect.model.Benne;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

@Repository
public class BenneRepository extends XmlRepository<Benne> {

    public BenneRepository(XmlStore store) {
        super(store, Benne.class);
    }
}
