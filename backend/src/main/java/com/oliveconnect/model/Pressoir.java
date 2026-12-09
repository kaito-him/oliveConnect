package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "pressoir")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "pressoirs", xsd = "pressoir.xsd")
public class Pressoir {

    @XmlAttribute
    private String id;

    private String nom;
    private double latitude;
    private double longitude;
    /** Default daily capacity in kg. */
    private int capaciteParDefautKg;

    /** Per-day overrides of the default capacity. */
    @XmlElementWrapper(name = "capacites")
    @XmlElement(name = "capacite")
    private List<Capacite> capacites = new ArrayList<>();

    public Pressoir() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public int getCapaciteParDefautKg() { return capaciteParDefautKg; }
    public void setCapaciteParDefautKg(int capaciteParDefautKg) { this.capaciteParDefautKg = capaciteParDefautKg; }

    public List<Capacite> getCapacites() { return capacites; }
    public void setCapacites(List<Capacite> capacites) { this.capacites = capacites; }

    /**
     * Capacity override for one day (also the root of the PUT /pressoirs/{id}/capacites/{date}
     * body, where only {@code kg} is read and the date comes from the URL).
     */
    @XmlRootElement(name = "capacite")
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Capacite {

        private String date;
        private int kg;

        public Capacite() {}

        public Capacite(String date, int kg) {
            this.date = date;
            this.kg = kg;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public int getKg() { return kg; }
        public void setKg(int kg) { this.kg = kg; }
    }
}
