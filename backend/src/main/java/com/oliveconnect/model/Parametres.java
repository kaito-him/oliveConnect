package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "parametres")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "parametres", xsd = "parametres.xsd")
public class Parametres {

    @XmlAttribute
    private String id;

    private boolean notificationEmailActive;
    private boolean notificationSmsActive;
    private double coopLatitude;
    private double coopLongitude;
    private int seuilStockDefaut;
    private int maxEssaisConnexion;
    private int dureeSessionHeures;

    public Parametres() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public boolean isNotificationEmailActive() { return notificationEmailActive; }
    public void setNotificationEmailActive(boolean notificationEmailActive) {
        this.notificationEmailActive = notificationEmailActive;
    }

    public boolean isNotificationSmsActive() { return notificationSmsActive; }
    public void setNotificationSmsActive(boolean notificationSmsActive) {
        this.notificationSmsActive = notificationSmsActive;
    }

    public double getCoopLatitude() { return coopLatitude; }
    public void setCoopLatitude(double coopLatitude) { this.coopLatitude = coopLatitude; }

    public double getCoopLongitude() { return coopLongitude; }
    public void setCoopLongitude(double coopLongitude) { this.coopLongitude = coopLongitude; }

    public int getSeuilStockDefaut() { return seuilStockDefaut; }
    public void setSeuilStockDefaut(int seuilStockDefaut) { this.seuilStockDefaut = seuilStockDefaut; }

    public int getMaxEssaisConnexion() { return maxEssaisConnexion; }
    public void setMaxEssaisConnexion(int maxEssaisConnexion) { this.maxEssaisConnexion = maxEssaisConnexion; }

    public int getDureeSessionHeures() { return dureeSessionHeures; }
    public void setDureeSessionHeures(int dureeSessionHeures) { this.dureeSessionHeures = dureeSessionHeures; }
}
