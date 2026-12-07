package com.oliveconnect.repository;

import com.oliveconnect.model.Tournee;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class TourneeRepository extends XmlRepository<Tournee> {

    public TourneeRepository(XmlStore store) {
        super(store, Tournee.class);
    }

    /** Non-cancelled tournées of a day. */
    public List<Tournee> findActiveByDate(String date) {
        return findAll().stream()
                .filter(t -> date != null && date.equals(t.getDate()))
                .filter(t -> !"ANNULEE".equals(t.getStatut()))
                .collect(Collectors.toList());
    }
}
