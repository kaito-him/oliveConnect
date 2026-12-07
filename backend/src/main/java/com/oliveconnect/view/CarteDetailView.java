package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "carteDetail")
@XmlAccessorType(XmlAccessType.FIELD)
public class CarteDetailView {

    @XmlElementWrapper(name = "vergers")
    @XmlElement(name = "verger")
    private List<VergerDetail> vergers = new ArrayList<>();

    public CarteDetailView() {}

    public List<VergerDetail> getVergers() { return vergers; }
    public void setVergers(List<VergerDetail> vergers) { this.vergers = vergers; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class VergerDetail {
        @XmlAttribute
        private String id;
        
        private double latitude;
        private double longitude;
        private String varieteNom;
        private String maturite;
        private String statutRecolte;
        private String nom;
        private String parcelle;
        private double superficieHa;
        private String agriculteurNom;
        private String recolteActiveId;
        private String recolteActiveStatut;
        private int alertesOuvertesCount;
        private boolean propre;

        public VergerDetail() {}

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public double getLatitude() { return latitude; }
        public void setLatitude(double latitude) { this.latitude = latitude; }

        public double getLongitude() { return longitude; }
        public void setLongitude(double longitude) { this.longitude = longitude; }

        public String getVarieteNom() { return varieteNom; }
        public void setVarieteNom(String varieteNom) { this.varieteNom = varieteNom; }

        public String getMaturite() { return maturite; }
        public void setMaturite(String maturite) { this.maturite = maturite; }

        public String getStatutRecolte() { return statutRecolte; }
        public void setStatutRecolte(String statutRecolte) { this.statutRecolte = statutRecolte; }

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public String getParcelle() { return parcelle; }
        public void setParcelle(String parcelle) { this.parcelle = parcelle; }

        public double getSuperficieHa() { return superficieHa; }
        public void setSuperficieHa(double superficieHa) { this.superficieHa = superficieHa; }

        public String getAgriculteurNom() { return agriculteurNom; }
        public void setAgriculteurNom(String agriculteurNom) { this.agriculteurNom = agriculteurNom; }

        public String getRecolteActiveId() { return recolteActiveId; }
        public void setRecolteActiveId(String recolteActiveId) { this.recolteActiveId = recolteActiveId; }

        public String getRecolteActiveStatut() { return recolteActiveStatut; }
        public void setRecolteActiveStatut(String recolteActiveStatut) { this.recolteActiveStatut = recolteActiveStatut; }

        public int getAlertesOuvertesCount() { return alertesOuvertesCount; }
        public void setAlertesOuvertesCount(int alertesOuvertesCount) { this.alertesOuvertesCount = alertesOuvertesCount; }

        public boolean isPropre() { return propre; }
        public void setPropre(boolean propre) { this.propre = propre; }
    }
}
