package com.oliveconnect.model;

import com.oliveconnect.xml.Collection;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "recolte")
@XmlAccessorType(XmlAccessType.FIELD)
@Collection(name = "recoltes", xsd = "recolte.xsd")
public class Recolte {

    @XmlAttribute
    private String id;

    private String vergerId;
    private String agriculteurId;
    private String type;
    private String dateSouhaitee;
    private String motif;
    private double quantiteEstimeeKg;
    private String remarques;
    private String statut;
    private String motifRefus;
    private String messageComplement;
    private String motifAnnulation;
    private String dateDeclaration;
    private String dateAnnulation;
    private String tourneeId;
    private String alerteId;

    public Recolte() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getVergerId() { return vergerId; }
    public void setVergerId(String vergerId) { this.vergerId = vergerId; }

    public String getAgriculteurId() { return agriculteurId; }
    public void setAgriculteurId(String agriculteurId) { this.agriculteurId = agriculteurId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getDateSouhaitee() { return dateSouhaitee; }
    public void setDateSouhaitee(String dateSouhaitee) { this.dateSouhaitee = dateSouhaitee; }

    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }

    public double getQuantiteEstimeeKg() { return quantiteEstimeeKg; }
    public void setQuantiteEstimeeKg(double quantiteEstimeeKg) { this.quantiteEstimeeKg = quantiteEstimeeKg; }

    public String getRemarques() { return remarques; }
    public void setRemarques(String remarques) { this.remarques = remarques; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getMotifRefus() { return motifRefus; }
    public void setMotifRefus(String motifRefus) { this.motifRefus = motifRefus; }

    public String getMessageComplement() { return messageComplement; }
    public void setMessageComplement(String messageComplement) { this.messageComplement = messageComplement; }

    public String getMotifAnnulation() { return motifAnnulation; }
    public void setMotifAnnulation(String motifAnnulation) { this.motifAnnulation = motifAnnulation; }

    public String getDateDeclaration() { return dateDeclaration; }
    public void setDateDeclaration(String dateDeclaration) { this.dateDeclaration = dateDeclaration; }

    public String getDateAnnulation() { return dateAnnulation; }
    public void setDateAnnulation(String dateAnnulation) { this.dateAnnulation = dateAnnulation; }

    public String getTourneeId() { return tourneeId; }
    public void setTourneeId(String tourneeId) { this.tourneeId = tourneeId; }

    public String getAlerteId() { return alerteId; }
    public void setAlerteId(String alerteId) { this.alerteId = alerteId; }
}
