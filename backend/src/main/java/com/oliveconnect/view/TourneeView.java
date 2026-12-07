package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/** Tournée enriched with the names of its chef, pressoir, resources and stops. */
@XmlRootElement(name = "tournee")
@XmlAccessorType(XmlAccessType.FIELD)
public class TourneeView {

    @XmlAttribute
    private String id;

    private String date;
    private String creneau;
    private String statut;
    private String chefEquipeId;
    private String chefEquipeNom;
    private String pressoirId;
    private String pressoirNom;

    @XmlElementWrapper(name = "ouvriers")
    @XmlElement(name = "ouvrier")
    private List<Ref> ouvriers = new ArrayList<>();

    @XmlElementWrapper(name = "tracteurs")
    @XmlElement(name = "tracteur")
    private List<Ref> tracteurs = new ArrayList<>();

    @XmlElementWrapper(name = "bennes")
    @XmlElement(name = "benne")
    private List<Ref> bennes = new ArrayList<>();

    @XmlElementWrapper(name = "etapes")
    @XmlElement(name = "etape")
    private List<EtapeView> etapes = new ArrayList<>();

    private int nbVergers;
    private double volumeEstimeKg;
    private double quantiteRecolteeKg;
    private int avancementPct;
    private String remarque;
    private String dateCreation;
    private String creeParId;

    public TourneeView() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getCreneau() { return creneau; }
    public void setCreneau(String creneau) { this.creneau = creneau; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getChefEquipeId() { return chefEquipeId; }
    public void setChefEquipeId(String chefEquipeId) { this.chefEquipeId = chefEquipeId; }

    public String getChefEquipeNom() { return chefEquipeNom; }
    public void setChefEquipeNom(String chefEquipeNom) { this.chefEquipeNom = chefEquipeNom; }

    public String getPressoirId() { return pressoirId; }
    public void setPressoirId(String pressoirId) { this.pressoirId = pressoirId; }

    public String getPressoirNom() { return pressoirNom; }
    public void setPressoirNom(String pressoirNom) { this.pressoirNom = pressoirNom; }

    public List<Ref> getOuvriers() { return ouvriers; }
    public void setOuvriers(List<Ref> ouvriers) { this.ouvriers = ouvriers; }

    public List<Ref> getTracteurs() { return tracteurs; }
    public void setTracteurs(List<Ref> tracteurs) { this.tracteurs = tracteurs; }

    public List<Ref> getBennes() { return bennes; }
    public void setBennes(List<Ref> bennes) { this.bennes = bennes; }

    public List<EtapeView> getEtapes() { return etapes; }
    public void setEtapes(List<EtapeView> etapes) { this.etapes = etapes; }

    public int getNbVergers() { return nbVergers; }
    public void setNbVergers(int nbVergers) { this.nbVergers = nbVergers; }

    public double getVolumeEstimeKg() { return volumeEstimeKg; }
    public void setVolumeEstimeKg(double volumeEstimeKg) { this.volumeEstimeKg = volumeEstimeKg; }

    public double getQuantiteRecolteeKg() { return quantiteRecolteeKg; }
    public void setQuantiteRecolteeKg(double quantiteRecolteeKg) { this.quantiteRecolteeKg = quantiteRecolteeKg; }

    public int getAvancementPct() { return avancementPct; }
    public void setAvancementPct(int avancementPct) { this.avancementPct = avancementPct; }

    public String getRemarque() { return remarque; }
    public void setRemarque(String remarque) { this.remarque = remarque; }

    public String getDateCreation() { return dateCreation; }
    public void setDateCreation(String dateCreation) { this.dateCreation = dateCreation; }

    public String getCreeParId() { return creeParId; }
    public void setCreeParId(String creeParId) { this.creeParId = creeParId; }

    /** {@code <ouvrier id="…">label</ouvrier>} */
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Ref {
        @XmlAttribute
        private String id;
        @XmlValue
        private String libelle;

        public Ref() {}

        public Ref(String id, String libelle) {
            this.id = id;
            this.libelle = libelle;
        }

        public String getId() { return id; }
        public String getLibelle() { return libelle; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class EtapeView {
        private int ordre;
        private String vergerId;
        private String vergerNom;
        private String recolteId;
        private String agriculteurNom;
        private String statut;
        private double quantiteEstimeeKg;
        private double quantiteKg;

        public EtapeView() {}

        public int getOrdre() { return ordre; }
        public void setOrdre(int ordre) { this.ordre = ordre; }

        public String getVergerId() { return vergerId; }
        public void setVergerId(String vergerId) { this.vergerId = vergerId; }

        public String getVergerNom() { return vergerNom; }
        public void setVergerNom(String vergerNom) { this.vergerNom = vergerNom; }

        public String getRecolteId() { return recolteId; }
        public void setRecolteId(String recolteId) { this.recolteId = recolteId; }

        public String getAgriculteurNom() { return agriculteurNom; }
        public void setAgriculteurNom(String agriculteurNom) { this.agriculteurNom = agriculteurNom; }

        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }

        public double getQuantiteEstimeeKg() { return quantiteEstimeeKg; }
        public void setQuantiteEstimeeKg(double quantiteEstimeeKg) { this.quantiteEstimeeKg = quantiteEstimeeKg; }

        public double getQuantiteKg() { return quantiteKg; }
        public void setQuantiteKg(double quantiteKg) { this.quantiteKg = quantiteKg; }
    }
}
