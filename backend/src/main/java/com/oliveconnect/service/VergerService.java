package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.AuthContext;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Utilisateur;
import com.oliveconnect.model.Variete;
import com.oliveconnect.model.Verger;
import com.oliveconnect.repository.UtilisateurRepository;
import com.oliveconnect.repository.VarieteRepository;
import com.oliveconnect.repository.VergerRepository;
import com.oliveconnect.view.VarieteViewList;
import com.oliveconnect.view.VergerView;
import com.oliveconnect.view.VergerViewList;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class VergerService {

    /** Serialises writes so the (agriculteurId, nom) uniqueness check cannot race. */
    private final Object lock = new Object();

    private final VergerRepository vergerRepository;
    private final VarieteRepository varieteRepository;
    private final UtilisateurRepository utilisateurRepository;

    public VergerService(VergerRepository vergerRepository,
                         VarieteRepository varieteRepository,
                         UtilisateurRepository utilisateurRepository) {
        this.vergerRepository = vergerRepository;
        this.varieteRepository = varieteRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    // ── Queries ──────────────────────────────────────────────────────────────

    public VarieteViewList listVarietes() {
        return new VarieteViewList(varieteRepository.findActives());
    }

    public VergerViewList list() {
        AuthContext.CurrentUser me = AuthContext.current();
        List<Verger> vergers = me.getRole() == Role.AGRICULTEUR
                ? vergerRepository.findByAgriculteurId(me.getId())
                : vergerRepository.findAll();
        Map<String, String> varietes = varieteNames();
        Map<String, String> agriculteurs = agriculteurNames();
        List<VergerView> views = vergers.stream()
                .sorted(Comparator.comparing(Verger::getNom, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .map(v -> VergerView.from(v, varietes.get(v.getVarieteId()), agriculteurs.get(v.getAgriculteurId())))
                .collect(Collectors.toList());
        return new VergerViewList(views);
    }

    public VergerView get(String id) {
        return toView(findVisible(id));
    }

    // ── Create / update ──────────────────────────────────────────────────────

    public VergerView create(Verger req) {
        AuthContext.CurrentUser me = AuthContext.current();
        validate(req);
        synchronized (lock) {
            checkUnique(me.getId(), req.getNom(), null);
            Verger v = new Verger();
            apply(v, req);
            v.setAgriculteurId(me.getId());
            v.setStatut("A_RECOLTER");
            v.setMaturite("VERTE");
            return toView(vergerRepository.save(v));
        }
    }

    public VergerView update(String id, Verger req) {
        AuthContext.CurrentUser me = AuthContext.current();
        validate(req);
        synchronized (lock) {
            Verger v = vergerRepository.findById(id)
                    .filter(x -> me.getId().equals(x.getAgriculteurId()))
                    .orElseThrow(VergerService::notFound);
            checkUnique(me.getId(), req.getNom(), v.getId());
            apply(v, req); // statut, maturite, agriculteurId are never taken from the client
            return toView(vergerRepository.save(v));
        }
    }

    // ── Internals ────────────────────────────────────────────────────────────

    private Verger findVisible(String id) {
        AuthContext.CurrentUser me = AuthContext.current();
        Verger v = vergerRepository.findById(id).orElseThrow(VergerService::notFound);
        if (me.getRole() == Role.AGRICULTEUR && !me.getId().equals(v.getAgriculteurId())) {
            throw notFound();
        }
        return v;
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Verger introuvable");
    }

    private void apply(Verger target, Verger req) {
        target.setNom(req.getNom().trim());
        target.setParcelle(req.getParcelle().trim());
        target.setVarieteId(req.getVarieteId());
        target.setSuperficieHa(req.getSuperficieHa());
        target.setNombreArbres(req.getNombreArbres());
        target.setLatitude(req.getLatitude());
        target.setLongitude(req.getLongitude());
    }

    private void validate(Verger req) {
        List<String> errors = new ArrayList<>();
        if (req.getNom() == null || req.getNom().isBlank()) errors.add("nom : obligatoire");
        if (req.getParcelle() == null || req.getParcelle().isBlank()) errors.add("parcelle : obligatoire");
        if (!(req.getSuperficieHa() > 0)) errors.add("superficieHa : doit être supérieure à 0");
        if (req.getNombreArbres() != null && req.getNombreArbres() < 0) {
            errors.add("nombreArbres : doit être supérieur ou égal à 0");
        }
        if (req.getLatitude() < -90 || req.getLatitude() > 90) {
            errors.add("latitude : doit être comprise entre -90 et 90");
        }
        if (req.getLongitude() < -180 || req.getLongitude() > 180) {
            errors.add("longitude : doit être comprise entre -180 et 180");
        }
        if (req.getVarieteId() == null || req.getVarieteId().isBlank()) {
            errors.add("varieteId : obligatoire");
        } else {
            Variete variete = varieteRepository.findById(req.getVarieteId()).orElse(null);
            if (variete == null || !variete.isActif()) {
                errors.add("varieteId : variété inconnue ou inactive");
            }
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Les données du verger sont invalides", errors);
        }
    }

    private void checkUnique(String agriculteurId, String nom, String exceptId) {
        String wanted = nom.trim();
        boolean duplicate = vergerRepository.findByAgriculteurId(agriculteurId).stream()
                .anyMatch(v -> !v.getId().equals(exceptId) && wanted.equalsIgnoreCase(v.getNom()));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "VERGER_DUPLICATE",
                    "Vous avez déjà un verger portant ce nom", List.of("nom : déjà utilisé"));
        }
    }

    private VergerView toView(Verger v) {
        String varieteNom = varieteRepository.findById(v.getVarieteId()).map(Variete::getNom).orElse(null);
        String agriculteurNom = utilisateurRepository.findById(v.getAgriculteurId())
                .map(u -> u.getPrenom() + " " + u.getNom()).orElse(null);
        return VergerView.from(v, varieteNom, agriculteurNom);
    }

    private Map<String, String> varieteNames() {
        return varieteRepository.findAll().stream()
                .collect(Collectors.toMap(Variete::getId, Variete::getNom, (a, b) -> a));
    }

    private Map<String, String> agriculteurNames() {
        return utilisateurRepository.findAll().stream()
                .collect(Collectors.toMap(Utilisateur::getId,
                        u -> u.getPrenom() + " " + u.getNom(), (a, b) -> a));
    }
}
