import { useCallback, useEffect, useRef, useState } from 'react';

import { alerteService } from '../services/alerteService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

/**
 * Controller for TraiterAlertesPage.
 * Loads all alerts visible to RESPONSABLE_COLLECTE and exposes transition actions.
 */
export function useTraitementAlertesController() {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await alerteService.list();
      setAlertes(list);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // After each action, reload and update the selected card
  async function afterAction(id) {
    await load();
    if (id) {
      setSelected((prev) => {
        // the reload will have refreshed alertes; resolve the updated object
        return prev; // will be overwritten below
      });
    }
  }

  function selectAlerte(a) {
    setSelected(a);
    setActionError('');
  }

  function closePanel() {
    setSelected(null);
    setActionError('');
  }

  async function withBusy(fn) {
    setBusy(true);
    setActionError('');
    try {
      const updated = await fn();
      // Refresh list and update selected card
      const list = await alerteService.list();
      setAlertes(list);
      if (updated) {
        setSelected(list.find((a) => a.id === updated.id) || null);
      }
      return true;
    } catch (err) {
      setActionError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const prendreEnCharge = useCallback((id) =>
    withBusy(async () => {
      const r = await alerteService.prendreEnCharge(id);
      toastRef.current.success('Alerte prise en charge.');
      return r;
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  const cloturer = useCallback((id, commentaire) =>
    withBusy(async () => {
      const r = await alerteService.cloturer(id, commentaire);
      toastRef.current.success('Alerte clôturée.');
      return r;
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  const rejeter = useCallback((id, motif) =>
    withBusy(async () => {
      const r = await alerteService.rejeter(id, motif);
      toastRef.current.success('Alerte rejetée.');
      return r;
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  const transformer = useCallback((id, quantite) =>
    withBusy(async () => {
      const r = await alerteService.transformerEnCollecteUrgente(id, quantite);
      toastRef.current.success('Récolte urgente créée (VALIDÉE).');
      return r;
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  const filtered = typeFilter
    ? alertes.filter((a) => a.typeCode === typeFilter)
    : alertes;

  return {
    alertes: filtered,
    allAlertes: alertes,
    loading,
    error,
    selected,
    busy,
    actionError,
    typeFilter,
    setTypeFilter,
    selectAlerte,
    closePanel,
    prendreEnCharge,
    cloturer,
    rejeter,
    transformer,
  };
}
