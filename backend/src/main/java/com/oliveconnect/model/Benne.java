package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "benne")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "bennes", xsd = "benne.xsd")
public class Benne {

    @XmlAttribute
    private String id;

    private String code;
    private int capaciteKg;
    private String etat;
    private boolean disponible;

    public Benne() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public int getCapaciteKg() { return capaciteKg; }
    public void setCapaciteKg(int capaciteKg) { this.capaciteKg = capaciteKg; }

    public String getEtat() { return etat; }
    public void setEtat(String etat) { this.etat = etat; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
}
