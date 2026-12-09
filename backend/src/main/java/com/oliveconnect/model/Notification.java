package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "notification")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "notifications", xsd = "notification.xsd")
public class Notification {

    @XmlAttribute
    private String id;

    private String destinataireId;
    private String message;
    private String priorite;
    private String dateEnvoi;
    private boolean lue;
    private String canal;

    public Notification() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDestinataireId() { return destinataireId; }
    public void setDestinataireId(String destinataireId) { this.destinataireId = destinataireId; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getPriorite() { return priorite; }
    public void setPriorite(String priorite) { this.priorite = priorite; }

    public String getDateEnvoi() { return dateEnvoi; }
    public void setDateEnvoi(String dateEnvoi) { this.dateEnvoi = dateEnvoi; }

    public boolean isLue() { return lue; }
    public void setLue(boolean lue) { this.lue = lue; }

    public String getCanal() { return canal; }
    public void setCanal(String canal) { this.canal = canal; }
}
