package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "cartePublic")
@XmlAccessorType(XmlAccessType.FIELD)
public class CartePublicView {

    @XmlElementWrapper(name = "vergers")
    @XmlElement(name = "verger")
    private List<VergerPublic> vergers = new ArrayList<>();

    public CartePublicView() {}

    public List<VergerPublic> getVergers() { return vergers; }
    public void setVergers(List<VergerPublic> vergers) { this.vergers = vergers; }

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class VergerPublic {
        @XmlAttribute
        private String id;
        
        private double latitude;
        private double longitude;
        private String varieteNom;
        private String maturite;
        private String statutRecolte;

        public VergerPublic() {}

        public VergerPublic(String id, double latitude, double longitude, String varieteNom, String maturite, String statutRecolte) {
            this.id = id;
            this.latitude = Math.round(latitude * 100.0) / 100.0;
            this.longitude = Math.round(longitude * 100.0) / 100.0;
            this.varieteNom = varieteNom;
            this.maturite = maturite;
            this.statutRecolte = statutRecolte;
        }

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
    }
}
