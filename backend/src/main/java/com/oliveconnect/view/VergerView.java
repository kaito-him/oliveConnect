package com.oliveconnect.view;

import com.oliveconnect.model.Verger;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "verger")
@XmlAccessorType(XmlAccessType.FIELD)
public class VergerView {

    @XmlAttribute
    private String id;

    private String agriculteurId;
    private String agriculteurNom;
    private String nom;
    private String parcelle;
    private String varieteId;
    private String varieteNom;
    private double superficieHa;
    private Integer nombreArbres;
    private double latitude;
    private double longitude;
    private String statut;
    private String maturite;

    public VergerView() {}

    public static VergerView from(Verger v, String varieteNom, String agriculteurNom) {
        VergerView view = new VergerView();
        view.id = v.getId();
        view.agriculteurId = v.getAgriculteurId();
        view.agriculteurNom = agriculteurNom;
        view.nom = v.getNom();
        view.parcelle = v.getParcelle();
        view.varieteId = v.getVarieteId();
        view.varieteNom = varieteNom;
        view.superficieHa = v.getSuperficieHa();
        view.nombreArbres = v.getNombreArbres();
        view.latitude = v.getLatitude();
        view.longitude = v.getLongitude();
        view.statut = v.getStatut();
        view.maturite = v.getMaturite();
        return view;
    }

    public String getId() { return id; }
    public String getAgriculteurId() { return agriculteurId; }
    public String getAgriculteurNom() { return agriculteurNom; }
    public String getNom() { return nom; }
    public String getParcelle() { return parcelle; }
    public String getVarieteId() { return varieteId; }
    public String getVarieteNom() { return varieteNom; }
    public double getSuperficieHa() { return superficieHa; }
    public Integer getNombreArbres() { return nombreArbres; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public String getStatut() { return statut; }
    public String getMaturite() { return maturite; }
}
