package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "importLog")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "importLogs", xsd = "importLog.xsd")
public class ImportLog {

    @XmlAttribute
    private String id;

    private String source;
    private String origine;
    private String fichier;
    private String date;
    private String statut;
    private int crees;
    private int misAJour;
    private int rejetes;

    @XmlElementWrapper(name = "erreurs")
    @XmlElement(name = "erreur")
    private List<Erreur> erreurs = new ArrayList<>();

    public ImportLog() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getOrigine() { return origine; }
    public void setOrigine(String origine) { this.origine = origine; }

    public String getFichier() { return fichier; }
    public void setFichier(String fichier) { this.fichier = fichier; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public int getCrees() { return crees; }
    public void setCrees(int crees) { this.crees = crees; }

    public int getMisAJour() { return misAJour; }
    public void setMisAJour(int misAJour) { this.misAJour = misAJour; }

    public int getRejetes() { return rejetes; }
    public void setRejetes(int rejetes) { this.rejetes = rejetes; }

    public List<Erreur> getErreurs() { return erreurs; }
    public void setErreurs(List<Erreur> erreurs) { this.erreurs = erreurs; }

    /** One problem found in an imported document (ligne 0 = not tied to a line). */
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Erreur {

        private int ligne;
        private String element;
        private String message;

        public Erreur() {}

        public Erreur(int ligne, String element, String message) {
            this.ligne = ligne;
            this.element = element;
            this.message = message;
        }

        public int getLigne() { return ligne; }
        public void setLigne(int ligne) { this.ligne = ligne; }

        public String getElement() { return element; }
        public void setElement(String element) { this.element = element; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}
