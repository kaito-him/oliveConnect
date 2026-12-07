package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "vergers")
@XmlAccessorType(XmlAccessType.FIELD)
public class VergerViewList {

    @XmlElement(name = "verger")
    private List<VergerView> vergers = new ArrayList<>();

    public VergerViewList() {}

    public VergerViewList(List<VergerView> vergers) {
        this.vergers = vergers;
    }

    public List<VergerView> getVergers() { return vergers; }
    public void setVergers(List<VergerView> vergers) { this.vergers = vergers; }
}
