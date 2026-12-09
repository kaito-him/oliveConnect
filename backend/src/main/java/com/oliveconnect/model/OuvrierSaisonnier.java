package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "ouvrierSaisonnier")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "ouvriers", xsd = "ouvrier.xsd")
public class OuvrierSaisonnier {

    @XmlAttribute
    private String id;

    private String nom;
    private String telephone;
    private boolean disponible;

    public OuvrierSaisonnier() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
}
