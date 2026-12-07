package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import jakarta.xml.bind.annotation.XmlRootElement;

@XmlRootElement(name = "alerte")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "alertes", xsd = "alerte.xsd")
public class Alerte {

    @XmlAttribute
    private String id;

    private String vergerId;
    private String agriculteurId;
    private String typeCode;
    private String description;
    private double latitude;
    private double longitude;
    private String statut;
    private String dateSignalement;
    private String responsableId;
    private String commentaireTraitement;
    private String motifRejet;
    private String recolteId;

    public Alerte() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getVergerId() { return vergerId; }
    public void setVergerId(String vergerId) { this.vergerId = vergerId; }

    public String getAgriculteurId() { return agriculteurId; }
    public void setAgriculteurId(String agriculteurId) { this.agriculteurId = agriculteurId; }

    public String getTypeCode() { return typeCode; }
    public void setTypeCode(String typeCode) { this.typeCode = typeCode; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getDateSignalement() { return dateSignalement; }
    public void setDateSignalement(String dateSignalement) { this.dateSignalement = dateSignalement; }

    public String getResponsableId() { return responsableId; }
    public void setResponsableId(String responsableId) { this.responsableId = responsableId; }

    public String getCommentaireTraitement() { return commentaireTraitement; }
    public void setCommentaireTraitement(String commentaireTraitement) { this.commentaireTraitement = commentaireTraitement; }

    public String getMotifRejet() { return motifRejet; }
    public void setMotifRejet(String motifRejet) { this.motifRejet = motifRejet; }

    public String getRecolteId() { return recolteId; }
    public void setRecolteId(String recolteId) { this.recolteId = recolteId; }
}
