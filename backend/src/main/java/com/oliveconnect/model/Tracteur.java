package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "tracteur")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "tracteurs", xsd = "tracteur.xsd")
public class Tracteur {

    @XmlAttribute
    private String id;

    private String immatriculation;
    private String etat;
    private boolean disponible;

    public Tracteur() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getImmatriculation() { return immatriculation; }
    public void setImmatriculation(String immatriculation) { this.immatriculation = immatriculation; }

    public String getEtat() { return etat; }
    public void setEtat(String etat) { this.etat = etat; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
}
