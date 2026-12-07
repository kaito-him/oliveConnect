package com.oliveconnect.view;

import com.oliveconnect.model.OuvrierSaisonnier;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "ouvriers")
@XmlAccessorType(XmlAccessType.FIELD)
public class OuvrierList {

    @XmlElement(name = "ouvrierSaisonnier")
    private List<OuvrierSaisonnier> ouvriers = new ArrayList<>();

    public OuvrierList() {}

    public OuvrierList(List<OuvrierSaisonnier> ouvriers) {
        this.ouvriers = ouvriers;
    }

    public List<OuvrierSaisonnier> getOuvriers() { return ouvriers; }
    public void setOuvriers(List<OuvrierSaisonnier> ouvriers) { this.ouvriers = ouvriers; }
}
