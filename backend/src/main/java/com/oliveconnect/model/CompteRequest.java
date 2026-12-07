package com.oliveconnect.model;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;

/** Body of POST /utilisateurs (creation) and PUT /utilisateurs/{id} (modification). */
@XmlRootElement(name = "compte")
@XmlAccessorType(XmlAccessType.FIELD)
public class CompteRequest {

    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String commune;
    private String role;
    private String motDePasse;

    public CompteRequest() {}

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

    public String getMotDePasse() { return motDePasse; }
    public void setMotDePasse(String motDePasse) { this.motDePasse = motDePasse; }
}
