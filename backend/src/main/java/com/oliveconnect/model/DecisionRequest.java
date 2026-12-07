package com.oliveconnect.model;

import jakarta.xml.bind.annotation.*;

/** Body of /recoltes/{id}/refuser (motif) and /demander-complement (message). */
@XmlRootElement(name = "decision")
@XmlAccessorType(XmlAccessType.FIELD)
public class DecisionRequest {

    private String motif;
    private String message;

    public DecisionRequest() {}

    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
