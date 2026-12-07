package com.oliveconnect.view;

import com.oliveconnect.model.Tracteur;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "tracteurs")
@XmlAccessorType(XmlAccessType.FIELD)
public class TracteurList {

    @XmlElement(name = "tracteur")
    private List<Tracteur> tracteurs = new ArrayList<>();

    public TracteurList() {}

    public TracteurList(List<Tracteur> tracteurs) {
        this.tracteurs = tracteurs;
    }

    public List<Tracteur> getTracteurs() { return tracteurs; }
    public void setTracteurs(List<Tracteur> tracteurs) { this.tracteurs = tracteurs; }
}
