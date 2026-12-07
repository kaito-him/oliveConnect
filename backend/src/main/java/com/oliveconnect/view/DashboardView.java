package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "dashboard")
@XmlAccessorType(XmlAccessType.FIELD)
public class DashboardView {

    // KPIs
    private double rendementKgParHa;
    private double delaiMoyenJours;
    private double tauxRemplissageBennesPct;

    // Rendement par variété
    @XmlElementWrapper(name = "rendementParVariete")
    @XmlElement(name = "variete")
    private List<RendementVariete> rendementParVariete = new ArrayList<>();

    // Compteurs
    @XmlElementWrapper(name = "recoltesParStatut")
    @XmlElement(name = "statut")
    private List<CompteurStatut> recoltesParStatut = new ArrayList<>();

    @XmlElementWrapper(name = "alertesParStatut")
    @XmlElement(name = "statut")
    private List<CompteurStatut> alertesParStatut = new ArrayList<>();

    @XmlElementWrapper(name = "tourneesParStatut")
    @XmlElement(name = "statut")
    private List<CompteurStatut> tourneesParStatut = new ArrayList<>();

    private double quantiteTotaleRecolteeKg;
    private int nbVergersActifs;

    // Utilisation pressoirs
    @XmlElementWrapper(name = "utilisationPressoirs")
    @XmlElement(name = "pressoir")
    private List<UtilisationPressoir> utilisationPressoirs = new ArrayList<>();

    public DashboardView() {}

    public double getRendementKgParHa() { return rendementKgParHa; }
    public void setRendementKgParHa(double rendementKgParHa) { this.rendementKgParHa = rendementKgParHa; }

    public double getDelaiMoyenJours() { return delaiMoyenJours; }
    public void setDelaiMoyenJours(double delaiMoyenJours) { this.delaiMoyenJours = delaiMoyenJours; }

    public double getTauxRemplissageBennesPct() { return tauxRemplissageBennesPct; }
    public void setTauxRemplissageBennesPct(double tauxRemplissageBennesPct) { this.tauxRemplissageBennesPct = tauxRemplissageBennesPct; }

    public List<RendementVariete> getRendementParVariete() { return rendementParVariete; }
    public void setRendementParVariete(List<RendementVariete> rendementParVariete) { this.rendementParVariete = rendementParVariete; }

    public List<CompteurStatut> getRecoltesParStatut() { return recoltesParStatut; }
    public void setRecoltesParStatut(List<CompteurStatut> recoltesParStatut) { this.recoltesParStatut = recoltesParStatut; }

    public List<CompteurStatut> getAlertesParStatut() { return alertesParStatut; }
    public void setAlertesParStatut(List<CompteurStatut> alertesParStatut) { this.alertesParStatut = alertesParStatut; }

    public List<CompteurStatut> getTourneesParStatut() { return tourneesParStatut; }
    public void setTourneesParStatut(List<CompteurStatut> tourneesParStatut) { this.tourneesParStatut = tourneesParStatut; }

    public double getQuantiteTotaleRecolteeKg() { return quantiteTotaleRecolteeKg; }
    public void setQuantiteTotaleRecolteeKg(double quantiteTotaleRecolteeKg) { this.quantiteTotaleRecolteeKg = quantiteTotaleRecolteeKg; }

    public int getNbVergersActifs() { return nbVergersActifs; }
    public void setNbVergersActifs(int nbVergersActifs) { this.nbVergersActifs = nbVergersActifs; }

    public List<UtilisationPressoir> getUtilisationPressoirs() { return utilisationPressoirs; }
    public void setUtilisationPressoirs(List<UtilisationPressoir> utilisationPressoirs) { this.utilisationPressoirs = utilisationPressoirs; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class RendementVariete {
        private String variete;
        private double kgParHa;

        public RendementVariete() {}

        public RendementVariete(String variete, double kgParHa) {
            this.variete = variete;
            this.kgParHa = Math.round(kgParHa * 10.0) / 10.0;
        }

        public String getVariete() { return variete; }
        public void setVariete(String variete) { this.variete = variete; }

        public double getKgParHa() { return kgParHa; }
        public void setKgParHa(double kgParHa) { this.kgParHa = kgParHa; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class CompteurStatut {
        private String statut;
        private int count;

        public CompteurStatut() {}

        public CompteurStatut(String statut, int count) {
            this.statut = statut;
            this.count = count;
        }

        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }

        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class UtilisationPressoir {
        private String pressoirNom;
        private double kgRecus;
        private double capaciteTotaleKg;

        public UtilisationPressoir() {}

        public UtilisationPressoir(String pressoirNom, double kgRecus, double capaciteTotaleKg) {
            this.pressoirNom = pressoirNom;
            this.kgRecus = kgRecus;
            this.capaciteTotaleKg = capaciteTotaleKg;
        }

        public String getPressoirNom() { return pressoirNom; }
        public void setPressoirNom(String pressoirNom) { this.pressoirNom = pressoirNom; }

        public double getKgRecus() { return kgRecus; }
        public void setKgRecus(double kgRecus) { this.kgRecus = kgRecus; }

        public double getCapaciteTotaleKg() { return capaciteTotaleKg; }
        public void setCapaciteTotaleKg(double capaciteTotaleKg) { this.capaciteTotaleKg = capaciteTotaleKg; }
    }
}
