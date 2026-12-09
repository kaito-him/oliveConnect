package com.oliveconnect.view;

import com.oliveconnect.model.Variete;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "varietes")
@XmlAccessorType(XmlAccessType.FIELD)
public class VarieteViewList {

    @XmlElement(name = "variete")
    private List<Variete> varietes = new ArrayList<>();

    public VarieteViewList() {}

    public VarieteViewList(List<Variete> varietes) {
        this.varietes = varietes;
    }

    public List<Variete> getVarietes() { return varietes; }
    public void setVarietes(List<Variete> varietes) { this.varietes = varietes; }
}
