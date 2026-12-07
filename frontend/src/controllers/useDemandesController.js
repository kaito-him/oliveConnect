import { useCallback, useEffect, useRef, useState } from 'react';

import { recolteService } from '../services/recolteService.js';
import { vergerService } from '../services/vergerService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

/** Demandes to process: DECLAREE (new) and COMPLEMENT_DEMANDE (waiting for the farmer). */
export function useDemandesController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [declarees, setDeclarees] = useState([]);
  const [complements, setComplements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedVerger, setSelectedVerger] = useState(null);
  const [vergerLoading, setVergerLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const vergerRequest = useRef(0);

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([
        recolteService.list({ statut: 'DECLAREE', tri: 'priorite' }),
        recolteService.list({ statut: 'COMPLEMENT_DEMANDE', tri: 'priorite' }),
      ]);
      setDeclarees(a);
      setComplements(b);
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const byType = useCallback((rows) => (typeFilter ? rows.filter((r) => r.type === typeFilter) : rows), [typeFilter]);

  const select = useCallback((demande) => {
    setSelected(demande);
    setSelectedVerger(null);
    setActionError('');
    if (!demande) return;
    const id = ++vergerRequest.current;
    setVergerLoading(true);
    vergerService
      .get(demande.vergerId)
      .then((v) => {
        if (id === vergerRequest.current) setSelectedVerger(v);
      })
      .catch(() => {
        // the drawer still shows the request without the map
      })
      .finally(() => {
        if (id === vergerRequest.current) setVergerLoading(false);
      });
  }, []);

  const close = useCallback(() => select(null), [select]);

  /** Optimistic removal once the server accepted the decision. */
  const removeRow = useCallback((id) => {
    setDeclarees((rows) => rows.filter((r) => r.id !== id));
    setComplements((rows) => rows.filter((r) => r.id !== id));
  }, []);

  const decide = useCallback(
    async (demande, action, successMessage) => {
      setBusy(true);
      setActionError('');
      try {
        await action();
        removeRow(demande.id);
        setSelected(null);
        toastRef.current.success(successMessage);
        return true;
      } catch (err) {
        const message = errorMessage(err);
        setActionError(message);
        toastRef.current.error(message);
        // A conflicting status means the list is stale: refresh it.
        if (err.code === 'INVALID_TRANSITION') load();
        return false;
      } finally {
        setBusy(false);
      }
    },
    [removeRow, load]
  );

  const accepter = useCallback(
    (d) => decide(d, () => recolteService.valider(d.id), `Demande de ${d.agriculteurNom} acceptée.`),
    [decide]
  );
  const refuser = useCallback(
    (d, motif) => decide(d, () => recolteService.refuser(d.id, motif), `Demande de ${d.agriculteurNom} refusée.`),
    [decide]
  );
  const demanderComplement = useCallback(
    (d, message) =>
      decide(
        d,
        () => recolteService.demanderComplement(d.id, message),
        `Complément demandé à ${d.agriculteurNom}.`
      ),
    [decide]
  );

  return {
    declarees: byType(declarees),
    complements: byType(complements),
    totals: { declarees: declarees.length, complements: complements.length },
    loading,
    typeFilter,
    setTypeFilter,
    selected,
    selectedVerger,
    vergerLoading,
    busy,
    actionError,
    select,
    close,
    accepter,
    refuser,
    demanderComplement,
  };
}
