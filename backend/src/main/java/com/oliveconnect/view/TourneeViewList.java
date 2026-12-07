package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "tournees")
@XmlAccessorType(XmlAccessType.FIELD)
public class TourneeViewList {

    @XmlElement(name = "tournee")
    private List<TourneeView> tournees = new ArrayList<>();

    public TourneeViewList() {}

    public TourneeViewList(List<TourneeView> tournees) {
        this.tournees = tournees;
    }

    public List<TourneeView> getTournees() { return tournees; }
    public void setTournees(List<TourneeView> tournees) { this.tournees = tournees; }
}
