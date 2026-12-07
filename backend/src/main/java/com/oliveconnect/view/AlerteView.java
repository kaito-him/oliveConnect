package com.oliveconnect.view;

import com.oliveconnect.model.Alerte;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import jakarta.xml.bind.annotation.XmlRootElement;

@XmlRootElement(name = "alerte")
@XmlAccessorType(XmlAccessType.FIELD)
public class AlerteView {

    @XmlAttribute
    private String id;

    private String vergerId;
    private String vergerNom;
    private String agriculteurId;
    private String agriculteurNom;
    private String typeCode;
    private String typeLibelle;
    private String description;
    private double latitude;
    private double longitude;
    private String statut;
    private String dateSignalement;
    private String responsableId;
    private String commentaireTraitement;
    private String motifRejet;
    private String recolteId;

    public AlerteView() {}

    public static AlerteView from(Alerte a, String vergerNom, String agriculteurNom, String typeLibelle) {
        AlerteView v = new AlerteView();
        v.id = a.getId();
        v.vergerId = a.getVergerId();
        v.vergerNom = vergerNom;
        v.agriculteurId = a.getAgriculteurId();
        v.agriculteurNom = agriculteurNom;
        v.typeCode = a.getTypeCode();
        v.typeLibelle = typeLibelle;
        v.description = a.getDescription();
        v.latitude = a.getLatitude();
        v.longitude = a.getLongitude();
        v.statut = a.getStatut();
        v.dateSignalement = a.getDateSignalement();
        v.responsableId = a.getResponsableId();
        v.commentaireTraitement = a.getCommentaireTraitement();
        v.motifRejet = a.getMotifRejet();
        v.recolteId = a.getRecolteId();
        return v;
    }

    public String getId() { return id; }
    public String getVergerId() { return vergerId; }
    public String getVergerNom() { return vergerNom; }
    public String getAgriculteurId() { return agriculteurId; }
    public String getAgriculteurNom() { return agriculteurNom; }
    public String getTypeCode() { return typeCode; }
    public String getTypeLibelle() { return typeLibelle; }
    public String getDescription() { return description; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public String getStatut() { return statut; }
    public String getDateSignalement() { return dateSignalement; }
    public String getResponsableId() { return responsableId; }
    public String getCommentaireTraitement() { return commentaireTraitement; }
    public String getMotifRejet() { return motifRejet; }
    public String getRecolteId() { return recolteId; }
}
