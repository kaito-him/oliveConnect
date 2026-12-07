package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "reservation")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "reservations", xsd = "reservation.xsd")
public class Reservation {

    @XmlAttribute
    private String id;

    private String ressourceType;
    private String ressourceId;
    private String tourneeId;
    private String date;
    private String creneau;

    public Reservation() {}

    public Reservation(String ressourceType, String ressourceId, String tourneeId, String date, String creneau) {
        this.ressourceType = ressourceType;
        this.ressourceId = ressourceId;
        this.tourneeId = tourneeId;
        this.date = date;
        this.creneau = creneau;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRessourceType() { return ressourceType; }
    public void setRessourceType(String ressourceType) { this.ressourceType = ressourceType; }

    public String getRessourceId() { return ressourceId; }
    public void setRessourceId(String ressourceId) { this.ressourceId = ressourceId; }

    public String getTourneeId() { return tourneeId; }
    public void setTourneeId(String tourneeId) { this.tourneeId = tourneeId; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getCreneau() { return creneau; }
    public void setCreneau(String creneau) { this.creneau = creneau; }
}
