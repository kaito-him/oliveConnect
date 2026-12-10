import { useCallback, useEffect, useRef, useState } from 'react';

import { tourneeService } from '../services/tourneeService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

/** List of tournées with filters, detail drawer, cancellation and deletion. */
export function useTourneesController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [filters, setFilters] = useState({ statut: '', date: '' });
  const [tournees, setTournees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const request = useRef(0);

  const load = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    try {
      const rows = await tourneeService.list(filters);
      if (id === request.current) setTournees(rows);
    } catch (err) {
      if (id === request.current) toastRef.current.error(errorMessage(err));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = useCallback((name, value) => setFilters((f) => ({ ...f, [name]: value })), []);
  const resetFilters = useCallback(() => setFilters({ statut: '', date: '' }), []);

  const select = useCallback((t) => setSelected(t), []);
  const close = useCallback(() => setSelected(null), []);

  const askCancel = useCallback((t) => setToCancel(t), []);
  const dismissCancel = useCallback(() => setToCancel(null), []);

  const confirmCancel = useCallback(async () => {
    if (!toCancel) return;
    setBusy(true);
    try {
      const updated = await tourneeService.annuler(toCancel.id);
      toastRef.current.success('La tournée a été annulée : les ressources et les demandes sont libérées.');
      setToCancel(null);
      setSelected((s) => (s && s.id === updated.id ? updated : s));
      await load();
    } catch (err) {
      toastRef.current.error(errorMessage(err));
      setToCancel(null);
      load(); // the status may have changed meanwhile
    } finally {
      setBusy(false);
    }
  }, [toCancel, load]);

  const askDelete = useCallback((t) => setToDelete(t), []);
  const dismissDelete = useCallback(() => setToDelete(null), []);

  const confirmDelete = useCallback(async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await tourneeService.supprimer(toDelete.id);
      toastRef.current.success('La tournée a été supprimée définitivement.');
      setToDelete(null);
      setSelected(null);
      await load();
    } catch (err) {
      toastRef.current.error(errorMessage(err));
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  }, [toDelete, load]);

  return {
    filters,
    setFilter,
    resetFilters,
    tournees,
    loading,
    selected,
    select,
    close,
    toCancel,
    askCancel,
    dismissCancel,
    confirmCancel,
    toDelete,
    askDelete,
    dismissDelete,
    confirmDelete,
    busy,
  };
}
