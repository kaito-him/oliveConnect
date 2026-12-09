package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "utilisateurs")
@XmlAccessorType(XmlAccessType.FIELD)
public class UtilisateurViewList {

    @XmlElement(name = "utilisateur")
    private List<UtilisateurView> utilisateurs = new ArrayList<>();

    public UtilisateurViewList() {}

    public UtilisateurViewList(List<UtilisateurView> utilisateurs) {
        this.utilisateurs = utilisateurs;
    }

    public List<UtilisateurView> getUtilisateurs() { return utilisateurs; }
    public void setUtilisateurs(List<UtilisateurView> utilisateurs) { this.utilisateurs = utilisateurs; }
}
