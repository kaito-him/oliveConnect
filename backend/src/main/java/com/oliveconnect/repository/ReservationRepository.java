package com.oliveconnect.repository;

import com.oliveconnect.model.Reservation;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class ReservationRepository extends XmlRepository<Reservation> {

    public ReservationRepository(XmlStore store) {
        super(store, Reservation.class);
    }

    public List<Reservation> findByDate(String date) {
        return findAll().stream()
                .filter(r -> date != null && date.equals(r.getDate()))
                .collect(Collectors.toList());
    }

    public List<Reservation> findByTourneeId(String tourneeId) {
        return findAll().stream()
                .filter(r -> tourneeId != null && tourneeId.equals(r.getTourneeId()))
                .collect(Collectors.toList());
    }
}
