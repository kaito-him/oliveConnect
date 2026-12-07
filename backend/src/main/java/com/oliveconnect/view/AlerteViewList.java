package com.oliveconnect.view;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;

import java.util.List;

@XmlRootElement(name = "alertes")
@XmlAccessorType(XmlAccessType.FIELD)
public class AlerteViewList {

    @XmlElement(name = "alerte")
    private List<AlerteView> alertes;

    public AlerteViewList() {}

    public AlerteViewList(List<AlerteView> alertes) {
        this.alertes = alertes;
    }

    public List<AlerteView> getAlertes() { return alertes; }
    public void setAlertes(List<AlerteView> alertes) { this.alertes = alertes; }
}
