package com.oliveconnect.view;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;

@XmlRootElement(name = "session")
@XmlAccessorType(XmlAccessType.FIELD)
public class SessionView {

    private String token;
    private String expiresAt;
    private UtilisateurView utilisateur;

    public SessionView() {}

    public SessionView(String token, String expiresAt, UtilisateurView utilisateur) {
        this.token = token;
        this.expiresAt = expiresAt;
        this.utilisateur = utilisateur;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getExpiresAt() { return expiresAt; }
    public void setExpiresAt(String expiresAt) { this.expiresAt = expiresAt; }

    public UtilisateurView getUtilisateur() { return utilisateur; }
    public void setUtilisateur(UtilisateurView utilisateur) { this.utilisateur = utilisateur; }
}
