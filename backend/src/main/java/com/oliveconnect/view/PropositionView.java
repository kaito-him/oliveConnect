package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/** Proposed order of passage: ordered ids, one item per récolte and weather/other warnings. */
@XmlRootElement(name = "proposition")
@XmlAccessorType(XmlAccessType.FIELD)
public class PropositionView {

    @XmlElementWrapper(name = "recolteIds")
    @XmlElement(name = "recolteId")
    private List<String> recolteIds = new ArrayList<>();

    @XmlElementWrapper(name = "items")
    @XmlElement(name = "item")
    private List<Item> items = new ArrayList<>();

    @XmlElementWrapper(name = "avertissements")
    @XmlElement(name = "avertissement")
    private List<String> avertissements = new ArrayList<>();

    private double volumeTotalKg;

    public PropositionView() {}

    public List<String> getRecolteIds() { return recolteIds; }
    public void setRecolteIds(List<String> recolteIds) { this.recolteIds = recolteIds; }

    public List<Item> getItems() { return items; }
    public void setItems(List<Item> items) { this.items = items; }

    public List<String> getAvertissements() { return avertissements; }
    public void setAvertissements(List<String> avertissements) { this.avertissements = avertissements; }

    public double getVolumeTotalKg() { return volumeTotalKg; }
    public void setVolumeTotalKg(double volumeTotalKg) { this.volumeTotalKg = volumeTotalKg; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Item {
        private int ordre;
        private String recolteId;
        private String vergerId;
        private String vergerNom;
        private String agriculteurNom;
        private boolean urgence;
        private String maturite;
        /** Great-circle distance between the coopérative and the verger. */
        private double distanceKm;
        private double quantiteEstimeeKg;

        public Item() {}

        public int getOrdre() { return ordre; }
        public void setOrdre(int ordre) { this.ordre = ordre; }

        public String getRecolteId() { return recolteId; }
        public void setRecolteId(String recolteId) { this.recolteId = recolteId; }

        public String getVergerId() { return vergerId; }
        public void setVergerId(String vergerId) { this.vergerId = vergerId; }

        public String getVergerNom() { return vergerNom; }
        public void setVergerNom(String vergerNom) { this.vergerNom = vergerNom; }

        public String getAgriculteurNom() { return agriculteurNom; }
        public void setAgriculteurNom(String agriculteurNom) { this.agriculteurNom = agriculteurNom; }

        public boolean isUrgence() { return urgence; }
        public void setUrgence(boolean urgence) { this.urgence = urgence; }

        public String getMaturite() { return maturite; }
        public void setMaturite(String maturite) { this.maturite = maturite; }

        public double getDistanceKm() { return distanceKm; }
        public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

        public double getQuantiteEstimeeKg() { return quantiteEstimeeKg; }
        public void setQuantiteEstimeeKg(double quantiteEstimeeKg) { this.quantiteEstimeeKg = quantiteEstimeeKg; }
    }
}
