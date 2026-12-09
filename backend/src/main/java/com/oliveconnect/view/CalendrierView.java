package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "calendrier")
@XmlAccessorType(XmlAccessType.FIELD)
public class CalendrierView {

    private String debut;
    private String fin;

    @XmlElementWrapper(name = "ressources")
    @XmlElement(name = "ressource")
    private List<Ressource> ressources = new ArrayList<>();

    @XmlElementWrapper(name = "cases")
    @XmlElement(name = "case")
    private List<Case> cases = new ArrayList<>();

    public CalendrierView() {}

    public String getDebut() { return debut; }
    public void setDebut(String debut) { this.debut = debut; }

    public String getFin() { return fin; }
    public void setFin(String fin) { this.fin = fin; }

    public List<Ressource> getRessources() { return ressources; }
    public void setRessources(List<Ressource> ressources) { this.ressources = ressources; }

    public List<Case> getCases() { return cases; }
    public void setCases(List<Case> cases) { this.cases = cases; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Ressource {
        private String type;
        private String id;
        private String nom;

        public Ressource() {}

        public Ressource(String type, String id, String nom) {
            this.type = type;
            this.id = id;
            this.nom = nom;
        }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
    }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Case {
        private String date;
        private String creneau;
        private String ressourceType;
        private String ressourceId;
        private String tourneeId;
        private String tourneeStatut;

        public Case() {}

        public Case(String date, String creneau, String ressourceType, String ressourceId, String tourneeId, String tourneeStatut) {
            this.date = date;
            this.creneau = creneau;
            this.ressourceType = ressourceType;
            this.ressourceId = ressourceId;
            this.tourneeId = tourneeId;
            this.tourneeStatut = tourneeStatut;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public String getCreneau() { return creneau; }
        public void setCreneau(String creneau) { this.creneau = creneau; }

        public String getRessourceType() { return ressourceType; }
        public void setRessourceType(String ressourceType) { this.ressourceType = ressourceType; }

        public String getRessourceId() { return ressourceId; }
        public void setRessourceId(String ressourceId) { this.ressourceId = ressourceId; }

        public String getTourneeId() { return tourneeId; }
        public void setTourneeId(String tourneeId) { this.tourneeId = tourneeId; }

        public String getTourneeStatut() { return tourneeStatut; }
        public void setTourneeStatut(String tourneeStatut) { this.tourneeStatut = tourneeStatut; }
    }
}
