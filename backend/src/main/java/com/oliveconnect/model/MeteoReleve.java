package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "meteoReleve")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "meteoReleves", xsd = "meteoReleve.xsd")
public class MeteoReleve {

    @XmlAttribute
    private String id;

    private String zone;
    private String date;
    private double pluieMm;
    private double temperatureC;
    private String risque;

    public MeteoReleve() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public double getPluieMm() { return pluieMm; }
    public void setPluieMm(double pluieMm) { this.pluieMm = pluieMm; }

    public double getTemperatureC() { return temperatureC; }
    public void setTemperatureC(double temperatureC) { this.temperatureC = temperatureC; }

    public String getRisque() { return risque; }
    public void setRisque(String risque) { this.risque = risque; }
}
