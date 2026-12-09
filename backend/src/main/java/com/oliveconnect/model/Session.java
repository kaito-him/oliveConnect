package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "session")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "sessions", xsd = "session.xsd")
public class Session {

    @XmlAttribute
    private String id;

    private String utilisateurId;
    private String expiresAt;

    public Session() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(String utilisateurId) { this.utilisateurId = utilisateurId; }

    public String getExpiresAt() { return expiresAt; }
    public void setExpiresAt(String expiresAt) { this.expiresAt = expiresAt; }
}
