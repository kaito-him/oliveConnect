package com.oliveconnect.repository;

import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class UtilisateurRepository extends XmlRepository<Utilisateur> {

    public UtilisateurRepository(XmlStore store) {
        super(store, Utilisateur.class);
    }

    public Optional<Utilisateur> findByEmail(String email) {
        return findAll().stream()
                .filter(u -> email != null && email.equalsIgnoreCase(u.getEmail()))
                .findFirst();
    }

    public List<Utilisateur> findByRole(String role) {
        return findAll().stream()
                .filter(u -> role != null && role.equals(u.getRole()))
                .collect(Collectors.toList());
    }

    public List<Utilisateur> findByStatut(String statut) {
        return findAll().stream()
                .filter(u -> statut != null && statut.equals(u.getStatut()))
                .collect(Collectors.toList());
    }
}
