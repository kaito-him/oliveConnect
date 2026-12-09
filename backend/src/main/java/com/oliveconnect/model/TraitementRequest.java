package com.oliveconnect.model;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;

@XmlRootElement(name = "traitement")
@XmlAccessorType(XmlAccessType.FIELD)
public class TraitementRequest {

    private String commentaire;
    private String motif;
    private double quantiteEstimeeKg;

    public TraitementRequest() {}

    public String getCommentaire() { return commentaire; }
    public void setCommentaire(String commentaire) { this.commentaire = commentaire; }

    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }

    public double getQuantiteEstimeeKg() { return quantiteEstimeeKg; }
    public void setQuantiteEstimeeKg(double quantiteEstimeeKg) { this.quantiteEstimeeKg = quantiteEstimeeKg; }
}
