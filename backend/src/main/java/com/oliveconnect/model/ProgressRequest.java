package com.oliveconnect.model;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Body of {@code PUT /tournees/{id}/progress}.
 * Sent by the CHEF_EQUIPE to update advancement, quantities and per-étape status.
 */
@XmlRootElement(name = "progressRequest")
@XmlAccessorType(XmlAccessType.FIELD)
public class ProgressRequest {

    private int avancementPct;
    private double quantiteRecolteeKg;

    @XmlElementWrapper(name = "etapes")
    @XmlElement(name = "etape")
    private List<EtapeUpdate> etapes = new ArrayList<>();

    private String remarque;

    public ProgressRequest() {}

    public int getAvancementPct() { return avancementPct; }
    public void setAvancementPct(int avancementPct) { this.avancementPct = avancementPct; }

    public double getQuantiteRecolteeKg() { return quantiteRecolteeKg; }
    public void setQuantiteRecolteeKg(double quantiteRecolteeKg) { this.quantiteRecolteeKg = quantiteRecolteeKg; }

    public List<EtapeUpdate> getEtapes() { return etapes; }
    public void setEtapes(List<EtapeUpdate> etapes) { this.etapes = etapes; }

    public String getRemarque() { return remarque; }
    public void setRemarque(String remarque) { this.remarque = remarque; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class EtapeUpdate {

        private int ordre;
        private String statut;
        private double quantiteKg;

        public EtapeUpdate() {}

        public int getOrdre() { return ordre; }
        public void setOrdre(int ordre) { this.ordre = ordre; }

        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }

        public double getQuantiteKg() { return quantiteKg; }
        public void setQuantiteKg(double quantiteKg) { this.quantiteKg = quantiteKg; }
    }
}
