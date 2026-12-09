package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "historique")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "historiques", xsd = "historique.xsd")
public class Historique {

    @XmlAttribute
    private String id;

    private String objetType;
    private String objetId;
    private String statut;
    private String commentaire;
    private String date;
    private String acteurId;

    public Historique() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getObjetType() { return objetType; }
    public void setObjetType(String objetType) { this.objetType = objetType; }

    public String getObjetId() { return objetId; }
    public void setObjetId(String objetId) { this.objetId = objetId; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getCommentaire() { return commentaire; }
    public void setCommentaire(String commentaire) { this.commentaire = commentaire; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getActeurId() { return acteurId; }
    public void setActeurId(String acteurId) { this.acteurId = acteurId; }
}
