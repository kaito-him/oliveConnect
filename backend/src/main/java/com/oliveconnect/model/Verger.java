package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "verger")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "vergers", xsd = "verger.xsd")
public class Verger {

    @XmlAttribute
    private String id;

    private String agriculteurId;
    private String nom;
    private String parcelle;
    private String varieteId;
    private double superficieHa;
    private Integer nombreArbres;
    private double latitude;
    private double longitude;
    private String statut;
    private String maturite;

    public Verger() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAgriculteurId() { return agriculteurId; }
    public void setAgriculteurId(String agriculteurId) { this.agriculteurId = agriculteurId; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getParcelle() { return parcelle; }
    public void setParcelle(String parcelle) { this.parcelle = parcelle; }

    public String getVarieteId() { return varieteId; }
    public void setVarieteId(String varieteId) { this.varieteId = varieteId; }

    public double getSuperficieHa() { return superficieHa; }
    public void setSuperficieHa(double superficieHa) { this.superficieHa = superficieHa; }

    public Integer getNombreArbres() { return nombreArbres; }
    public void setNombreArbres(Integer nombreArbres) { this.nombreArbres = nombreArbres; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getMaturite() { return maturite; }
    public void setMaturite(String maturite) { this.maturite = maturite; }
}
