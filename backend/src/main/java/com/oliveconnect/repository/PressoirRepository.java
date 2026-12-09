package com.oliveconnect.repository;

import com.oliveconnect.model.Pressoir;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class PressoirRepository extends XmlRepository<Pressoir> {

    public PressoirRepository(XmlStore store) {
        super(store, Pressoir.class);
    }

    public Optional<Pressoir> findByNom(String nom) {
        return findAll().stream()
                .filter(p -> nom != null && nom.trim().equalsIgnoreCase(p.getNom()))
                .findFirst();
    }
}
