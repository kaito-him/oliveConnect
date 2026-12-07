package com.oliveconnect.model;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/** Body of POST /tournees/proposition: the récoltes to order. */
@XmlRootElement(name = "propositionRequest")
@XmlAccessorType(XmlAccessType.FIELD)
public class PropositionRequest {

    @XmlElementWrapper(name = "recolteIds")
    @XmlElement(name = "recolteId")
    private List<String> recolteIds = new ArrayList<>();

    public PropositionRequest() {}

    public List<String> getRecolteIds() { return recolteIds; }
    public void setRecolteIds(List<String> recolteIds) { this.recolteIds = recolteIds; }
}
