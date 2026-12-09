package com.oliveconnect.view;

import com.oliveconnect.model.TypeAlerte;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;

import java.util.List;

@XmlRootElement(name = "typesAlerte")
@XmlAccessorType(XmlAccessType.FIELD)
public class TypeAlerteList {

    @XmlElement(name = "typeAlerte")
    private List<TypeAlerte> typesAlerte;

    public TypeAlerteList() {}

    public TypeAlerteList(List<TypeAlerte> typesAlerte) {
        this.typesAlerte = typesAlerte;
    }

    public List<TypeAlerte> getTypesAlerte() { return typesAlerte; }
    public void setTypesAlerte(List<TypeAlerte> typesAlerte) { this.typesAlerte = typesAlerte; }
}
