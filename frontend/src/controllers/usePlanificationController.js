import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { parseSuggestions } from '../models/Tournee.js';
import { localTodayIso } from '../models/Recolte.js';
import { recolteService } from '../services/recolteService.js';
import { tourneeService } from '../services/tourneeService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

export const STEPS = [
  { id: 1, label: 'Demandes validées' },
  { id: 2, label: 'Ordre de passage' },
  { id: 3, label: 'Date, créneau et ressources' },
  { id: 4, label: 'Récapitulatif' },
];

const EMPTY_CHOIX = { chefId: '', pressoirId: '', ouvrierIds: [], tracteurIds: [], benneIds: [] };

const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const keyOf = (ids) => [...ids].sort().join('|');

/**
 * State machine of the 4-step wizard "Planifier une tournée".
 * Nothing is lost when going back and forth: selection, order, date/slot and chosen resources live here.
 */
export function usePlanificationController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [step, setStep] = useState(1);

  // step 1
  const [recoltes, setRecoltes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // step 2
  const [proposition, setProposition] = useState(null);
  const [propositionKey, setPropositionKey] = useState('');
  const [orderIds, setOrderIds] = useState([]);
  const [avertissements, setAvertissements] = useState([]);
  const [proposing, setProposing] = useState(false);

  // step 3
  const [date, setDateState] = useState('');
  const [creneau, setCreneau] = useState('MATIN');
  const [dispo, setDispo] = useState(null);
  const [dispoLoading, setDispoLoading] = useState(false);
  const [dispoVersion, setDispoVersion] = useState(0);
  const [choix, setChoix] = useState(EMPTY_CHOIX);

  // validation / submission
  const [stepErrors, setStepErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  /** { code, message, details, suggestions } of the last refused creation. */
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);

  const dispoRequest = useRef(0);
  const orderRef = useRef(orderIds);
  orderRef.current = orderIds;

  // ── Step 1: validated demandes ────────────────────────────────────────────
  const loadRecoltes = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await recolteService.list({ statut: 'VALIDEE', tri: 'priorite' });
      setRecoltes(rows);
      setSelectedIds((ids) => ids.filter((id) => rows.some((r) => r.id === id)));
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecoltes();
  }, [loadRecoltes]);

  const toggleRecolte = useCallback((id) => setSelectedIds((ids) => toggleIn(ids, id)), []);
  const toggleAll = useCallback(
    () => setSelectedIds((ids) => (ids.length === recoltes.length ? [] : recoltes.map((r) => r.id))),
    [recoltes]
  );

  const recolteById = useMemo(() => new Map(recoltes.map((r) => [r.id, r])), [recoltes]);
  const selectedVolumeKg = useMemo(
    () => selectedIds.reduce((sum, id) => sum + (Number(recolteById.get(id)?.quantiteEstimeeKg) || 0), 0),
    [selectedIds, recolteById]
  );

  // ── Step 2: order of passage ──────────────────────────────────────────────
  const proposer = useCallback(async () => {
    setProposing(true);
    try {
      const p = await tourneeService.proposer(selectedIds, date || undefined);
      setProposition(p);
      setPropositionKey(keyOf(selectedIds));
      setOrderIds(p.recolteIds);
      setAvertissements(p.avertissements);
      return true;
    } catch (err) {
      toastRef.current.error(errorMessage(err));
      return false;
    } finally {
      setProposing(false);
    }
  }, [selectedIds, date]);

  /** Items in the current (possibly manually changed) order. */
  const orderedItems = useMemo(() => {
    if (!proposition) return [];
    const byId = new Map(proposition.items.map((i) => [i.recolteId, i]));
    return orderIds.map((id) => byId.get(id)).filter(Boolean);
  }, [proposition, orderIds]);

  const move = useCallback((index, delta) => {
    setOrderIds((ids) => {
      const target = index + delta;
      if (target < 0 || target >= ids.length) return ids;
      const next = [...ids];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);

  const volumeKg = useMemo(() => orderedItems.reduce((s, i) => s + (Number(i.quantiteEstimeeKg) || 0), 0), [orderedItems]);

  // ── Step 3: date, slot and resources ──────────────────────────────────────
  const dateValid = !!date && date >= localTodayIso();

  const setDate = useCallback((value) => {
    setDateState(value);
    setError(null);
  }, []);

  const resourcesStep = step >= 3;

  useEffect(() => {
    if (!resourcesStep || !dateValid || !creneau) return undefined;
    const id = ++dispoRequest.current;
    setDispoLoading(true);
    tourneeService
      .disponibilites(date, creneau)
      .then((d) => {
        if (id !== dispoRequest.current) return;
        setDispo(d);
        // keep only the choices that are still free on this date/slot
        setChoix((c) => ({
          chefId: d.chefs.some((x) => x.id === c.chefId) ? c.chefId : '',
          pressoirId: d.pressoirs.some((x) => x.id === c.pressoirId) ? c.pressoirId : '',
          ouvrierIds: c.ouvrierIds.filter((x) => d.ouvriers.some((o) => o.id === x)),
          tracteurIds: c.tracteurIds.filter((x) => d.tracteurs.some((t) => t.id === x)),
          benneIds: c.benneIds.filter((x) => d.bennes.some((b) => b.id === x)),
        }));
      })
      .catch((err) => {
        if (id !== dispoRequest.current) return;
        setDispo(null);
        toastRef.current.error(errorMessage(err));
      })
      .finally(() => {
        if (id === dispoRequest.current) setDispoLoading(false);
      });
    // rain warnings depend on the date: refresh them without touching the order
    tourneeService
      .proposer(orderRef.current, date)
      .then((p) => id === dispoRequest.current && setAvertissements(p.avertissements))
      .catch(() => {});
    return undefined;
  }, [resourcesStep, date, creneau, dateValid, dispoVersion]);

  const toggleResource = useCallback((kind, id) => {
    setChoix((c) => ({ ...c, [kind]: toggleIn(c[kind], id) }));
  }, []);
  const setChef = useCallback((chefId) => setChoix((c) => ({ ...c, chefId })), []);
  const setPressoir = useCallback((pressoirId) => setChoix((c) => ({ ...c, pressoirId })), []);

  const capaciteBennesKg = useMemo(
    () => (dispo ? dispo.bennes.filter((b) => choix.benneIds.includes(b.id)).reduce((s, b) => s + b.capaciteKg, 0) : 0),
    [dispo, choix.benneIds]
  );
  const pressoirChoisi = useMemo(
    () => dispo?.pressoirs.find((p) => p.id === choix.pressoirId) || null,
    [dispo, choix.pressoirId]
  );

  // ── Navigation ────────────────────────────────────────────────────────────
  const validateStep3 = useCallback(() => {
    const errors = [];
    if (!date) errors.push('Choisissez la date de la tournée.');
    else if (!dateValid) errors.push('La date ne peut pas être dans le passé.');
    if (!choix.chefId) errors.push("Choisissez un chef d'équipe.");
    if (choix.ouvrierIds.length === 0) errors.push('Choisissez au moins un ouvrier.');
    if (choix.tracteurIds.length === 0) errors.push('Choisissez au moins un tracteur.');
    if (choix.benneIds.length === 0) errors.push('Choisissez au moins une benne.');
    if (!choix.pressoirId) errors.push('Choisissez un pressoir.');
    return errors;
  }, [date, dateValid, choix]);

  const next = useCallback(async () => {
    setStepErrors([]);
    if (step === 1) {
      if (selectedIds.length === 0) {
        setStepErrors(['Sélectionnez au moins une demande de récolte.']);
        return;
      }
      // the proposition is only recomputed when the selection changed: a manual order is kept otherwise
      if (!proposition || propositionKey !== keyOf(selectedIds)) {
        if (!(await proposer())) return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      const errors = validateStep3();
      if (errors.length > 0) {
        setStepErrors(errors);
        return;
      }
      setStep(4);
    }
  }, [step, selectedIds, proposition, propositionKey, proposer, validateStep3]);

  const back = useCallback(() => {
    setStepErrors([]);
    setError(null);
    // availability may have changed since the last check: refresh it when returning to step 3
    if (step === 4) setDispoVersion((v) => v + 1);
    setStep((s) => Math.max(1, s - 1));
  }, [step]);

  const goTo = useCallback(
    (target) => {
      // the stepper only lets the user go back to a step already reached
      setStepErrors([]);
      setStep((s) => (target < s ? target : s));
    },
    []
  );

  // ── Creation ──────────────────────────────────────────────────────────────
  const creer = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const tournee = await tourneeService.creer({
        date,
        creneau,
        chefEquipeId: choix.chefId,
        pressoirId: choix.pressoirId,
        ouvrierIds: choix.ouvrierIds,
        tracteurIds: choix.tracteurIds,
        benneIds: choix.benneIds,
        recolteIds: orderIds,
      });
      setCreated(tournee);
      toastRef.current.success('La tournée a été planifiée.');
    } catch (err) {
      const details = err.details || [];
      setError({
        code: err.code || '',
        message: errorMessage(err),
        details,
        suggestions: parseSuggestions(details),
      });
    } finally {
      setBusy(false);
    }
  }, [date, creneau, choix, orderIds]);

  /** Chip "Essayer le <date>": back to step 3 with that date (free resources are re-checked). */
  const essayerDate = useCallback((value) => {
    setDateState(value);
    setError(null);
    setStepErrors([]);
    setDispoVersion((v) => v + 1);
    setStep(3);
  }, []);

  /** Chip "Utiliser <pressoir>": back to step 3 with that pressoir selected. */
  const essayerPressoir = useCallback((pressoirId) => {
    setChoix((c) => ({ ...c, pressoirId }));
    setError(null);
    setStepErrors([]);
    setDispoVersion((v) => v + 1);
    setStep(3);
  }, []);

  /** Starts over after a success. */
  const recommencer = useCallback(() => {
    setCreated(null);
    setStep(1);
    setSelectedIds([]);
    setProposition(null);
    setPropositionKey('');
    setOrderIds([]);
    setAvertissements([]);
    setDateState('');
    setCreneau('MATIN');
    setDispo(null);
    setChoix(EMPTY_CHOIX);
    setError(null);
    setStepErrors([]);
    loadRecoltes();
  }, [loadRecoltes]);

  return {
    step,
    loading,
    recoltes,
    selectedIds,
    selectedVolumeKg,
    toggleRecolte,
    toggleAll,
    proposing,
    orderedItems,
    avertissements,
    volumeKg,
    move,
    date,
    setDate,
    creneau,
    setCreneau,
    dateValid,
    dispo,
    dispoLoading,
    choix,
    toggleResource,
    setChef,
    setPressoir,
    capaciteBennesKg,
    pressoirChoisi,
    stepErrors,
    busy,
    error,
    created,
    next,
    back,
    goTo,
    creer,
    essayerDate,
    essayerPressoir,
    recommencer,
  };
}
