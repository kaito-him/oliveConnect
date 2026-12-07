package com.oliveconnect.view;

import com.oliveconnect.model.Utilisateur;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "utilisateur")
@XmlAccessorType(XmlAccessType.FIELD)
public class UtilisateurView {

    @XmlAttribute
    private String id;

    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String commune;
    private String role;
    private String statut;
    private String dateCreation;

    public UtilisateurView() {}

    public static UtilisateurView from(Utilisateur u) {
        UtilisateurView v = new UtilisateurView();
        v.id = u.getId();
        v.nom = u.getNom();
        v.prenom = u.getPrenom();
        v.email = u.getEmail();
        v.telephone = u.getTelephone();
        v.commune = u.getCommune();
        v.role = u.getRole();
        v.statut = u.getStatut();
        v.dateCreation = u.getDateCreation();
        return v;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getCommune() { return commune; }
    public void setCommune(String commune) { this.commune = commune; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getDateCreation() { return dateCreation; }
    public void setDateCreation(String dateCreation) { this.dateCreation = dateCreation; }
}
