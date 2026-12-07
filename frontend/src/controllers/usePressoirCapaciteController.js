import { useCallback, useEffect, useRef, useState } from 'react';

import { Pressoir } from '../models/Pressoir.js';
import { pressoirService } from '../services/pressoirService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

/** Local date as YYYY-MM-DD, `offsetDays` from today. */
function localIso(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function usePressoirCapaciteController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [pressoirs, setPressoirs] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    pressoirService
      .list()
      .then((list) => {
        if (cancelled) return;
        setPressoirs(list);
        setSelectedId((id) => id || list[0]?.id || '');
      })
      .catch((err) => !cancelled && toastRef.current.error(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = pressoirs.find((p) => p.id === selectedId) || null;

  const replace = useCallback((updated) => {
    setPressoirs((list) => list.map((p) => (p.id === updated.id ? updated : p)));
  }, []);

  /** Runs a call returning the updated pressoir. @returns {Promise<{ok: boolean, message?: string}>} */
  const run = useCallback(
    async (call, successMessage) => {
      try {
        replace(await call());
        toastRef.current.success(successMessage);
        return { ok: true };
      } catch (err) {
        const message = errorMessage(err);
        toastRef.current.error(message);
        return { ok: false, message };
      }
    },
    [replace]
  );

  const saveDefaut = useCallback(
    (kg) => {
      const draft = new Pressoir({ ...selected, capaciteParDefautKg: kg });
      return run(() => pressoirService.update(selected.id, draft), 'Capacité par défaut enregistrée.');
    },
    [selected, run]
  );

  const saveOverride = useCallback(
    (date, kg) => run(() => pressoirService.setCapacite(selected.id, date, kg), 'Capacité du jour enregistrée.'),
    [selected, run]
  );

  const removeOverride = useCallback(
    (date) => run(() => pressoirService.removeCapacite(selected.id, date), 'Capacité par défaut rétablie pour ce jour.'),
    [selected, run]
  );

  return {
    pressoirs,
    selected,
    selectedId,
    setSelectedId,
    loading,
    minDate: localIso(0),
    maxDate: localIso(120),
    saveDefaut,
    saveOverride,
    removeOverride,
  };
}
