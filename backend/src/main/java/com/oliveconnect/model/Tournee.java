package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "tournee")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "tournees", xsd = "tournee.xsd")
public class Tournee {

    @XmlAttribute
    private String id;

    private String date;
    private String creneau;
    private String statut;
    private String chefEquipeId;
    private String pressoirId;

    @XmlElementWrapper(name = "ouvrierIds")
    @XmlElement(name = "ouvrierId")
    private List<String> ouvrierIds = new ArrayList<>();

    @XmlElementWrapper(name = "tracteurIds")
    @XmlElement(name = "tracteurId")
    private List<String> tracteurIds = new ArrayList<>();

    @XmlElementWrapper(name = "benneIds")
    @XmlElement(name = "benneId")
    private List<String> benneIds = new ArrayList<>();

    @XmlElementWrapper(name = "etapes")
    @XmlElement(name = "etape")
    private List<Etape> etapes = new ArrayList<>();

    private double volumeEstimeKg;
    private double quantiteRecolteeKg;
    private int avancementPct;
    private String remarque;
    private String dateCreation;
    private String creeParId;

    public Tournee() {}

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

    public String getPressoirId() { return pressoirId; }
    public void setPressoirId(String pressoirId) { this.pressoirId = pressoirId; }

    public List<String> getOuvrierIds() { return ouvrierIds; }
    public void setOuvrierIds(List<String> ouvrierIds) { this.ouvrierIds = ouvrierIds; }

    public List<String> getTracteurIds() { return tracteurIds; }
    public void setTracteurIds(List<String> tracteurIds) { this.tracteurIds = tracteurIds; }

    public List<String> getBenneIds() { return benneIds; }
    public void setBenneIds(List<String> benneIds) { this.benneIds = benneIds; }

    public List<Etape> getEtapes() { return etapes; }
    public void setEtapes(List<Etape> etapes) { this.etapes = etapes; }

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

    /** One stop of the round: a récolte on a verger. */
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Etape {

        private int ordre;
        private String vergerId;
        private String recolteId;
        private String statut;
        private double quantiteKg;

        public Etape() {}

        public int getOrdre() { return ordre; }
        public void setOrdre(int ordre) { this.ordre = ordre; }

        public String getVergerId() { return vergerId; }
        public void setVergerId(String vergerId) { this.vergerId = vergerId; }

        public String getRecolteId() { return recolteId; }
        public void setRecolteId(String recolteId) { this.recolteId = recolteId; }

        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }

        public double getQuantiteKg() { return quantiteKg; }
        public void setQuantiteKg(double quantiteKg) { this.quantiteKg = quantiteKg; }
    }
}
