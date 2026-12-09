package com.oliveconnect.repository;

import com.oliveconnect.model.Session;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class SessionRepository extends XmlRepository<Session> {

    public SessionRepository(XmlStore store) {
        super(store, Session.class);
    }

    public List<Session> findByUtilisateurId(String utilisateurId) {
        return findAll().stream()
                .filter(s -> utilisateurId != null && utilisateurId.equals(s.getUtilisateurId()))
                .collect(Collectors.toList());
    }
}
