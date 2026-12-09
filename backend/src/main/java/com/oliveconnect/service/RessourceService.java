package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.model.Benne;
import com.oliveconnect.model.OuvrierSaisonnier;
import com.oliveconnect.model.Tracteur;
import com.oliveconnect.repository.BenneRepository;
import com.oliveconnect.repository.OuvrierRepository;
import com.oliveconnect.repository.TracteurRepository;
import com.oliveconnect.view.BenneList;
import com.oliveconnect.view.OuvrierList;
import com.oliveconnect.view.TracteurList;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

@Service
public class RessourceService {

    private static final Set<String> ETATS = Set.of("BON", "EN_MAINTENANCE", "HORS_SERVICE");
    private static final Pattern TELEPHONE = Pattern.compile("[0-9+ ]{8,15}");
    private static final Pattern IMMATRICULATION = Pattern.compile("[0-9A-Za-z \\-]{3,15}");

    /** Serialises writes so the uniqueness checks (plate, code) cannot race. */
    private final Object lock = new Object();

    private final OuvrierRepository ouvrierRepository;
    private final TracteurRepository tracteurRepository;
    private final BenneRepository benneRepository;

    public RessourceService(OuvrierRepository ouvrierRepository,
                            TracteurRepository tracteurRepository,
                            BenneRepository benneRepository) {
        this.ouvrierRepository = ouvrierRepository;
        this.tracteurRepository = tracteurRepository;
        this.benneRepository = benneRepository;
    }

    // ── Ouvriers ─────────────────────────────────────────────────────────────

    public OuvrierList listOuvriers() {
        List<OuvrierSaisonnier> all = new ArrayList<>(ouvrierRepository.findAll());
        all.sort(Comparator.comparing(OuvrierSaisonnier::getNom, String.CASE_INSENSITIVE_ORDER));
        return new OuvrierList(all);
    }

    public OuvrierSaisonnier createOuvrier(OuvrierSaisonnier req) {
        validateOuvrier(req);
        synchronized (lock) {
            OuvrierSaisonnier o = new OuvrierSaisonnier();
            applyOuvrier(o, req);
            return ouvrierRepository.save(o);
        }
    }

    public OuvrierSaisonnier updateOuvrier(String id, OuvrierSaisonnier req) {
        validateOuvrier(req);
        synchronized (lock) {
            OuvrierSaisonnier o = ouvrierRepository.findById(id)
                    .orElseThrow(() -> notFound("Ouvrier introuvable"));
            applyOuvrier(o, req);
            return ouvrierRepository.save(o);
        }
    }

    private void applyOuvrier(OuvrierSaisonnier target, OuvrierSaisonnier req) {
        target.setNom(req.getNom().trim());
        target.setTelephone(req.getTelephone().trim());
        target.setDisponible(req.isDisponible());
    }

    private void validateOuvrier(OuvrierSaisonnier req) {
        List<String> errors = new ArrayList<>();
        if (isBlank(req.getNom())) errors.add("nom : obligatoire");
        if (isBlank(req.getTelephone()) || !TELEPHONE.matcher(req.getTelephone().trim()).matches()) {
            errors.add("telephone : 8 à 15 caractères (chiffres, espaces ou +)");
        }
        failIfAny(errors, "Les données de l'ouvrier sont invalides");
    }

    // ── Tracteurs ────────────────────────────────────────────────────────────

    public TracteurList listTracteurs() {
        List<Tracteur> all = new ArrayList<>(tracteurRepository.findAll());
        all.sort(Comparator.comparing(Tracteur::getImmatriculation, String.CASE_INSENSITIVE_ORDER));
        return new TracteurList(all);
    }

    public Tracteur createTracteur(Tracteur req) {
        validateTracteur(req);
        synchronized (lock) {
            checkPlateUnique(req.getImmatriculation(), null);
            Tracteur t = new Tracteur();
            applyTracteur(t, req);
            return tracteurRepository.save(t);
        }
    }

    public Tracteur updateTracteur(String id, Tracteur req) {
        validateTracteur(req);
        synchronized (lock) {
            Tracteur t = tracteurRepository.findById(id)
                    .orElseThrow(() -> notFound("Tracteur introuvable"));
            checkPlateUnique(req.getImmatriculation(), t.getId());
            applyTracteur(t, req);
            return tracteurRepository.save(t);
        }
    }

    private void applyTracteur(Tracteur target, Tracteur req) {
        target.setImmatriculation(req.getImmatriculation().trim());
        target.setEtat(req.getEtat());
        target.setDisponible(req.isDisponible());
    }

    private void validateTracteur(Tracteur req) {
        List<String> errors = new ArrayList<>();
        if (isBlank(req.getImmatriculation())) {
            errors.add("immatriculation : obligatoire");
        } else if (!IMMATRICULATION.matcher(req.getImmatriculation().trim()).matches()) {
            errors.add("immatriculation : 3 à 15 caractères (lettres, chiffres, espaces ou tirets)");
        }
        if (req.getEtat() == null || !ETATS.contains(req.getEtat())) {
            errors.add("etat : doit être BON, EN_MAINTENANCE ou HORS_SERVICE");
        }
        failIfAny(errors, "Les données du tracteur sont invalides");
    }

    private void checkPlateUnique(String immatriculation, String exceptId) {
        String wanted = immatriculation.trim();
        boolean duplicate = tracteurRepository.findAll().stream()
                .anyMatch(t -> !t.getId().equals(exceptId) && wanted.equalsIgnoreCase(t.getImmatriculation()));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "TRACTEUR_DUPLICATE",
                    "Un tracteur avec cette immatriculation existe déjà",
                    List.of("immatriculation : déjà utilisée"));
        }
    }

    // ── Bennes ───────────────────────────────────────────────────────────────

    public BenneList listBennes() {
        List<Benne> all = new ArrayList<>(benneRepository.findAll());
        all.sort(Comparator.comparing(Benne::getCode, String.CASE_INSENSITIVE_ORDER));
        return new BenneList(all);
    }

    public Benne createBenne(Benne req) {
        validateBenne(req);
        synchronized (lock) {
            checkCodeUnique(req.getCode(), null);
            Benne b = new Benne();
            applyBenne(b, req);
            return benneRepository.save(b);
        }
    }

    public Benne updateBenne(String id, Benne req) {
        validateBenne(req);
        synchronized (lock) {
            Benne b = benneRepository.findById(id)
                    .orElseThrow(() -> notFound("Benne introuvable"));
            checkCodeUnique(req.getCode(), b.getId());
            applyBenne(b, req);
            return benneRepository.save(b);
        }
    }

    private void applyBenne(Benne target, Benne req) {
        target.setCode(req.getCode().trim());
        target.setCapaciteKg(req.getCapaciteKg());
        target.setEtat(req.getEtat());
        target.setDisponible(req.isDisponible());
    }

    private void validateBenne(Benne req) {
        List<String> errors = new ArrayList<>();
        if (isBlank(req.getCode())) errors.add("code : obligatoire");
        if (req.getCapaciteKg() < 100 || req.getCapaciteKg() > 5000) {
            errors.add("capaciteKg : doit être comprise entre 100 et 5000");
        }
        if (req.getEtat() == null || !ETATS.contains(req.getEtat())) {
            errors.add("etat : doit être BON, EN_MAINTENANCE ou HORS_SERVICE");
        }
        failIfAny(errors, "Les données de la benne sont invalides");
    }

    private void checkCodeUnique(String code, String exceptId) {
        String wanted = code.trim();
        boolean duplicate = benneRepository.findAll().stream()
                .anyMatch(b -> !b.getId().equals(exceptId) && wanted.equalsIgnoreCase(b.getCode()));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "BENNE_DUPLICATE",
                    "Une benne avec ce code existe déjà",
                    List.of("code : déjà utilisé"));
        }
    }

    // ── Disponibilité / état ─────────────────────────────────────────────────

    /**
     * Deactivates (disponible=false, etat=HORS_SERVICE for tractors and skips) or
     * reactivates (disponible=true, etat=BON) a resource. Resources are never deleted
     * because reservations will reference them.
     *
     * @param type "ouvriers", "tracteurs" or "bennes"
     * @return the updated resource
     */
    public Object setDisponibilite(String type, String id, boolean disponible) {
        synchronized (lock) {
            switch (type) {
                case "ouvriers": {
                    OuvrierSaisonnier o = ouvrierRepository.findById(id)
                            .orElseThrow(() -> notFound("Ouvrier introuvable"));
                    o.setDisponible(disponible);
                    return ouvrierRepository.save(o);
                }
                case "tracteurs": {
                    Tracteur t = tracteurRepository.findById(id)
                            .orElseThrow(() -> notFound("Tracteur introuvable"));
                    t.setDisponible(disponible);
                    t.setEtat(disponible ? "BON" : "HORS_SERVICE");
                    return tracteurRepository.save(t);
                }
                case "bennes": {
                    Benne b = benneRepository.findById(id)
                            .orElseThrow(() -> notFound("Benne introuvable"));
                    b.setDisponible(disponible);
                    b.setEtat(disponible ? "BON" : "HORS_SERVICE");
                    return benneRepository.save(b);
                }
                default:
                    throw notFound("Type de ressource inconnu");
            }
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    private static void failIfAny(List<String> errors, String message) {
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR", message, errors);
        }
    }
}
