package com.oliveconnect.model.xmlimport;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/**
 * XML import/export document "donneesDynamiques": weather, orchard maturity and pressoir capacity overrides.
 */
@XmlRootElement(name = "donneesDynamiques")
@XmlAccessorType(XmlAccessType.FIELD)
public class DonneesDynamiquesDoc {

    @XmlElement(name = "meteo")
    private List<MeteoItem> meteos = new ArrayList<>();

    @XmlElement(name = "maturite")
    private List<MaturiteItem> maturites = new ArrayList<>();

    @XmlElement(name = "capacite")
    private List<CapaciteItem> capacites = new ArrayList<>();

    public DonneesDynamiquesDoc() {}

    public List<MeteoItem> getMeteos() { return meteos; }
    public void setMeteos(List<MeteoItem> meteos) { this.meteos = meteos; }

    public List<MaturiteItem> getMaturites() { return maturites; }
    public void setMaturites(List<MaturiteItem> maturites) { this.maturites = maturites; }

    public List<CapaciteItem> getCapacites() { return capacites; }
    public void setCapacites(List<CapaciteItem> capacites) { this.capacites = capacites; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class MeteoItem {

        @XmlAttribute
        private String date;

        @XmlAttribute
        private String zone;

        @XmlAttribute
        private double pluieMm;

        @XmlAttribute
        private double temperatureC;

        @XmlAttribute
        private String risque;

        public MeteoItem() {}

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public String getZone() { return zone; }
        public void setZone(String zone) { this.zone = zone; }

        public double getPluieMm() { return pluieMm; }
        public void setPluieMm(double pluieMm) { this.pluieMm = pluieMm; }

        public double getTemperatureC() { return temperatureC; }
        public void setTemperatureC(double temperatureC) { this.temperatureC = temperatureC; }

        public String getRisque() { return risque; }
        public void setRisque(String risque) { this.risque = risque; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class MaturiteItem {

        @XmlAttribute
        private String agriculteurEmail;

        @XmlAttribute
        private String vergerNom;

        @XmlAttribute
        private String niveau;

        @XmlAttribute
        private String date;

        public MaturiteItem() {}

        public String getAgriculteurEmail() { return agriculteurEmail; }
        public void setAgriculteurEmail(String agriculteurEmail) { this.agriculteurEmail = agriculteurEmail; }

        public String getVergerNom() { return vergerNom; }
        public void setVergerNom(String vergerNom) { this.vergerNom = vergerNom; }

        public String getNiveau() { return niveau; }
        public void setNiveau(String niveau) { this.niveau = niveau; }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class CapaciteItem {

        @XmlAttribute
        private String pressoirNom;

        @XmlAttribute
        private String date;

        @XmlAttribute
        private int kg;

        public CapaciteItem() {}

        public String getPressoirNom() { return pressoirNom; }
        public void setPressoirNom(String pressoirNom) { this.pressoirNom = pressoirNom; }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public int getKg() { return kg; }
        public void setKg(int kg) { this.kg = kg; }

    }
}
