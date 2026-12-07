package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/** Resources free on a date/slot, and the remaining capacity of each pressoir. */
@XmlRootElement(name = "disponibilites")
@XmlAccessorType(XmlAccessType.FIELD)
public class DisponibilitesView {

    private String date;
    private String creneau;

    @XmlElementWrapper(name = "ouvriers")
    @XmlElement(name = "ouvrier")
    private List<Ouvrier> ouvriers = new ArrayList<>();

    @XmlElementWrapper(name = "tracteurs")
    @XmlElement(name = "tracteur")
    private List<Tracteur> tracteurs = new ArrayList<>();

    @XmlElementWrapper(name = "bennes")
    @XmlElement(name = "benne")
    private List<Benne> bennes = new ArrayList<>();

    @XmlElementWrapper(name = "chefsEquipe")
    @XmlElement(name = "chefEquipe")
    private List<Chef> chefsEquipe = new ArrayList<>();

    @XmlElementWrapper(name = "pressoirs")
    @XmlElement(name = "pressoir")
    private List<Pressoir> pressoirs = new ArrayList<>();

    public DisponibilitesView() {}

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getCreneau() { return creneau; }
    public void setCreneau(String creneau) { this.creneau = creneau; }

    public List<Ouvrier> getOuvriers() { return ouvriers; }
    public List<Tracteur> getTracteurs() { return tracteurs; }
    public List<Benne> getBennes() { return bennes; }
    public List<Chef> getChefsEquipe() { return chefsEquipe; }
    public List<Pressoir> getPressoirs() { return pressoirs; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Ouvrier {
        @XmlAttribute private String id;
        private String nom;
        private String telephone;

        public Ouvrier() {}
        public Ouvrier(String id, String nom, String telephone) {
            this.id = id; this.nom = nom; this.telephone = telephone;
        }
        public String getId() { return id; }
        public String getNom() { return nom; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Tracteur {
        @XmlAttribute private String id;
        private String immatriculation;

        public Tracteur() {}
        public Tracteur(String id, String immatriculation) {
            this.id = id; this.immatriculation = immatriculation;
        }
        public String getId() { return id; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Benne {
        @XmlAttribute private String id;
        private String code;
        private int capaciteKg;

        public Benne() {}
        public Benne(String id, String code, int capaciteKg) {
            this.id = id; this.code = code; this.capaciteKg = capaciteKg;
        }
        public String getId() { return id; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Chef {
        @XmlAttribute private String id;
        private String nom;

        public Chef() {}
        public Chef(String id, String nom) { this.id = id; this.nom = nom; }
        public String getId() { return id; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Pressoir {
        @XmlAttribute private String id;
        private String nom;
        private int capaciteKg;
        private double capaciteRestanteKg;

        public Pressoir() {}
        public Pressoir(String id, String nom, int capaciteKg, double capaciteRestanteKg) {
            this.id = id; this.nom = nom; this.capaciteKg = capaciteKg;
            this.capaciteRestanteKg = capaciteRestanteKg;
        }
        public String getId() { return id; }
        public double getCapaciteRestanteKg() { return capaciteRestanteKg; }
    }
}
