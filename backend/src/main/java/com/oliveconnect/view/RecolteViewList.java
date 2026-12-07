package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "recoltes")
@XmlAccessorType(XmlAccessType.FIELD)
public class RecolteViewList {

    @XmlElement(name = "recolte")
    private List<RecolteView> recoltes = new ArrayList<>();

    public RecolteViewList() {}

    public RecolteViewList(List<RecolteView> recoltes) {
        this.recoltes = recoltes;
    }

    public List<RecolteView> getRecoltes() { return recoltes; }
    public void setRecoltes(List<RecolteView> recoltes) { this.recoltes = recoltes; }
}
