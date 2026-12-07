package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "pressoirs")
@XmlAccessorType(XmlAccessType.FIELD)
public class PressoirViewList {

    @XmlElement(name = "pressoir")
    private List<PressoirView> pressoirs = new ArrayList<>();

    public PressoirViewList() {}

    public PressoirViewList(List<PressoirView> pressoirs) {
        this.pressoirs = pressoirs;
    }

    public List<PressoirView> getPressoirs() { return pressoirs; }
    public void setPressoirs(List<PressoirView> pressoirs) { this.pressoirs = pressoirs; }
}
