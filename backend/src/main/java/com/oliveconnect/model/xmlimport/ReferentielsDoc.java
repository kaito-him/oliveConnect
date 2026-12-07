package com.oliveconnect.model.xmlimport;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/**
 * XML import/export document "referentiels": reference data identified by business keys (no ids).
 */
@XmlRootElement(name = "referentiels")
@XmlAccessorType(XmlAccessType.FIELD)
public class ReferentielsDoc {

    @XmlElementWrapper(name = "varietes")
    @XmlElement(name = "variete")
    private List<VarieteItem> varietes = new ArrayList<>();

    @XmlElementWrapper(name = "vergers")
    @XmlElement(name = "verger")
    private List<VergerItem> vergers = new ArrayList<>();

    @XmlElementWrapper(name = "ouvriers")
    @XmlElement(name = "ouvrier")
    private List<OuvrierItem> ouvriers = new ArrayList<>();

    @XmlElementWrapper(name = "tracteurs")
    @XmlElement(name = "tracteur")
    private List<TracteurItem> tracteurs = new ArrayList<>();

    @XmlElementWrapper(name = "bennes")
    @XmlElement(name = "benne")
    private List<BenneItem> bennes = new ArrayList<>();

    @XmlElementWrapper(name = "pressoirs")
    @XmlElement(name = "pressoir")
    private List<PressoirItem> pressoirs = new ArrayList<>();

    public ReferentielsDoc() {}

    public List<VarieteItem> getVarietes() { return varietes; }
    public void setVarietes(List<VarieteItem> varietes) { this.varietes = varietes; }

    public List<VergerItem> getVergers() { return vergers; }
    public void setVergers(List<VergerItem> vergers) { this.vergers = vergers; }

    public List<OuvrierItem> getOuvriers() { return ouvriers; }
    public void setOuvriers(List<OuvrierItem> ouvriers) { this.ouvriers = ouvriers; }

    public List<TracteurItem> getTracteurs() { return tracteurs; }
    public void setTracteurs(List<TracteurItem> tracteurs) { this.tracteurs = tracteurs; }

    public List<BenneItem> getBennes() { return bennes; }
    public void setBennes(List<BenneItem> bennes) { this.bennes = bennes; }

    public List<PressoirItem> getPressoirs() { return pressoirs; }
    public void setPressoirs(List<PressoirItem> pressoirs) { this.pressoirs = pressoirs; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class VarieteItem {

        @XmlAttribute
        private String nom;

        @XmlAttribute
        private String description;

        public VarieteItem() {}

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class VergerItem {

        @XmlAttribute
        private String agriculteurEmail;

        @XmlAttribute
        private String nom;

        @XmlAttribute
        private String parcelle;

        @XmlAttribute
        private String varieteNom;

        @XmlAttribute
        private double superficieHa;

        @XmlAttribute
        private double latitude;

        @XmlAttribute
        private double longitude;

        public VergerItem() {}

        public String getAgriculteurEmail() { return agriculteurEmail; }
        public void setAgriculteurEmail(String agriculteurEmail) { this.agriculteurEmail = agriculteurEmail; }

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public String getParcelle() { return parcelle; }
        public void setParcelle(String parcelle) { this.parcelle = parcelle; }

        public String getVarieteNom() { return varieteNom; }
        public void setVarieteNom(String varieteNom) { this.varieteNom = varieteNom; }

        public double getSuperficieHa() { return superficieHa; }
        public void setSuperficieHa(double superficieHa) { this.superficieHa = superficieHa; }

        public double getLatitude() { return latitude; }
        public void setLatitude(double latitude) { this.latitude = latitude; }

        public double getLongitude() { return longitude; }
        public void setLongitude(double longitude) { this.longitude = longitude; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class OuvrierItem {

        @XmlAttribute
        private String nom;

        @XmlAttribute
        private String telephone;

        public OuvrierItem() {}

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public String getTelephone() { return telephone; }
        public void setTelephone(String telephone) { this.telephone = telephone; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class TracteurItem {

        @XmlAttribute
        private String immatriculation;

        @XmlAttribute
        private String etat;

        public TracteurItem() {}

        public String getImmatriculation() { return immatriculation; }
        public void setImmatriculation(String immatriculation) { this.immatriculation = immatriculation; }

        public String getEtat() { return etat; }
        public void setEtat(String etat) { this.etat = etat; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class BenneItem {

        @XmlAttribute
        private String code;

        @XmlAttribute
        private int capaciteKg;

        @XmlAttribute
        private String etat;

        public BenneItem() {}

        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }

        public int getCapaciteKg() { return capaciteKg; }
        public void setCapaciteKg(int capaciteKg) { this.capaciteKg = capaciteKg; }

        public String getEtat() { return etat; }
        public void setEtat(String etat) { this.etat = etat; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class PressoirItem {

        @XmlAttribute
        private String nom;

        @XmlAttribute
        private double latitude;

        @XmlAttribute
        private double longitude;

        @XmlAttribute
        private int capaciteParDefautKg;

        public PressoirItem() {}

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public double getLatitude() { return latitude; }
        public void setLatitude(double latitude) { this.latitude = latitude; }

        public double getLongitude() { return longitude; }
        public void setLongitude(double longitude) { this.longitude = longitude; }

        public int getCapaciteParDefautKg() { return capaciteParDefautKg; }
        public void setCapaciteParDefautKg(int capaciteParDefautKg) { this.capaciteParDefautKg = capaciteParDefautKg; }

    }
}
