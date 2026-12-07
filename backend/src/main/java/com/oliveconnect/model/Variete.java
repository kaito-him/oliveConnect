package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "variete")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "varietes", xsd = "variete.xsd")
public class Variete {

    @XmlAttribute
    private String id;

    private String nom;
    private String description;
    private boolean actif;

    public Variete() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
}
