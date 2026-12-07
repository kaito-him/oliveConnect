package com.oliveconnect.view;

import com.oliveconnect.model.Recolte;
import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "recolte")
@XmlAccessorType(XmlAccessType.FIELD)
public class RecolteView {

    @XmlAttribute
    private String id;

    private String vergerId;
    private String vergerNom;
    private String varieteNom;
    private String agriculteurId;
    private String agriculteurNom;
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
    private String tourneeDate;
    private String alerteId;

    public RecolteView() {}

    public static RecolteView from(Recolte r, String vergerNom, String varieteNom,
                                   String agriculteurNom, String tourneeDate) {
        RecolteView v = new RecolteView();
        v.id = r.getId();
        v.vergerId = r.getVergerId();
        v.vergerNom = vergerNom;
        v.varieteNom = varieteNom;
        v.agriculteurId = r.getAgriculteurId();
        v.agriculteurNom = agriculteurNom;
        v.type = r.getType();
        v.dateSouhaitee = r.getDateSouhaitee();
        v.motif = r.getMotif();
        v.quantiteEstimeeKg = r.getQuantiteEstimeeKg();
        v.remarques = r.getRemarques();
        v.statut = r.getStatut();
        v.motifRefus = r.getMotifRefus();
        v.messageComplement = r.getMessageComplement();
        v.motifAnnulation = r.getMotifAnnulation();
        v.dateDeclaration = r.getDateDeclaration();
        v.dateAnnulation = r.getDateAnnulation();
        v.tourneeId = r.getTourneeId();
        v.tourneeDate = tourneeDate;
        v.alerteId = r.getAlerteId();
        return v;
    }

    public String getId() { return id; }
    public String getVergerId() { return vergerId; }
    public String getVergerNom() { return vergerNom; }
    public String getVarieteNom() { return varieteNom; }
    public String getAgriculteurId() { return agriculteurId; }
    public String getAgriculteurNom() { return agriculteurNom; }
    public String getType() { return type; }
    public String getDateSouhaitee() { return dateSouhaitee; }
    public String getMotif() { return motif; }
    public double getQuantiteEstimeeKg() { return quantiteEstimeeKg; }
    public String getRemarques() { return remarques; }
    public String getStatut() { return statut; }
    public String getMotifRefus() { return motifRefus; }
    public String getMessageComplement() { return messageComplement; }
    public String getMotifAnnulation() { return motifAnnulation; }
    public String getDateDeclaration() { return dateDeclaration; }
    public String getDateAnnulation() { return dateAnnulation; }
    public String getTourneeId() { return tourneeId; }
    public String getTourneeDate() { return tourneeDate; }
    public String getAlerteId() { return alerteId; }
}
