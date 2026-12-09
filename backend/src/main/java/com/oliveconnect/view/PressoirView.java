package com.oliveconnect.view;

import com.oliveconnect.model.Pressoir;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/** Pressoir + effective capacity today + effective capacity of the next 14 days. */
@XmlRootElement(name = "pressoir")
@XmlAccessorType(XmlAccessType.FIELD)
public class PressoirView {

    @XmlAttribute
    private String id;

    private String nom;
    private double latitude;
    private double longitude;
    private int capaciteParDefautKg;

    @XmlElementWrapper(name = "capacites")
    @XmlElement(name = "capacite")
    private List<Pressoir.Capacite> capacites = new ArrayList<>();

    private int capaciteEffectiveAujourdhui;

    @XmlElementWrapper(name = "prochains14Jours")
    @XmlElement(name = "jour")
    private List<Jour> prochains14Jours = new ArrayList<>();

    public PressoirView() {}

    public static PressoirView from(Pressoir p, int capaciteEffectiveAujourdhui, List<Jour> prochains14Jours) {
        PressoirView v = new PressoirView();
        v.id = p.getId();
        v.nom = p.getNom();
        v.latitude = p.getLatitude();
        v.longitude = p.getLongitude();
        v.capaciteParDefautKg = p.getCapaciteParDefautKg();
        v.capacites = new ArrayList<>(p.getCapacites());
        v.capaciteEffectiveAujourdhui = capaciteEffectiveAujourdhui;
        v.prochains14Jours = prochains14Jours;
        return v;
    }

    public String getId() { return id; }
    public String getNom() { return nom; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public int getCapaciteParDefautKg() { return capaciteParDefautKg; }
    public List<Pressoir.Capacite> getCapacites() { return capacites; }
    public int getCapaciteEffectiveAujourdhui() { return capaciteEffectiveAujourdhui; }
    public List<Jour> getProchains14Jours() { return prochains14Jours; }

    /** Effective capacity of one day. */
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Jour {

        private String date;
        private int kg;

        public Jour() {}

        public Jour(String date, int kg) {
            this.date = date;
            this.kg = kg;
        }

        public String getDate() { return date; }
        public int getKg() { return kg; }
    }
}
