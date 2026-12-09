package com.oliveconnect.view;

import com.oliveconnect.model.Benne;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "bennes")
@XmlAccessorType(XmlAccessType.FIELD)
public class BenneList {

    @XmlElement(name = "benne")
    private List<Benne> bennes = new ArrayList<>();

    public BenneList() {}

    public BenneList(List<Benne> bennes) {
        this.bennes = bennes;
    }

    public List<Benne> getBennes() { return bennes; }
    public void setBennes(List<Benne> bennes) { this.bennes = bennes; }
}
