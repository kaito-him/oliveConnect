package com.oliveconnect.repository;

import com.oliveconnect.model.MeteoReleve;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

@Repository
public class MeteoReleveRepository extends XmlRepository<MeteoReleve> {

    public MeteoReleveRepository(XmlStore store) {
        super(store, MeteoReleve.class);
    }
}
