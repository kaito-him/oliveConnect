import { useCallback, useEffect, useRef, useState } from 'react';

import { vergerService } from '../services/vergerService.js';
import { varieteService } from '../services/varieteService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

const FIELDS = ['nom', 'parcelle', 'varieteId', 'superficieHa', 'nombreArbres', 'latitude', 'longitude'];

/** Maps a failed save to field errors (409 / 422 details) or a general message. */
function saveFailure(err) {
  const fieldErrors = {};
  if (err.code === 'VERGER_DUPLICATE') {
    fieldErrors.nom = 'Vous avez déjà un verger portant ce nom.';
  } else if (err.status === 422) {
    (err.details || []).forEach((d) => {
      const field = FIELDS.find((f) => d.includes(`'${f}'`) || d.startsWith(`${f} :`));
      if (field && !fieldErrors[field]) fieldErrors[field] = d.replace(/^.*?:\s*/, '');
    });
  }
  const known = Object.keys(fieldErrors).length > 0;
  return { ok: false, fieldErrors, message: known ? '' : errorMessage(err) };
}

export function useVergersController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [vergers, setVergers] = useState([]);
  const [varietes, setVarietes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadVergers = useCallback(async () => {
    try {
      setVergers(await vergerService.list());
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVergers();
    varieteService
      .list()
      .then(setVarietes)
      .catch((err) => toastRef.current.error(errorMessage(err)));
  }, [loadVergers]);

  /** @returns {Promise<{ok: true} | {ok: false, fieldErrors: object, message: string}>} */
  const saveVerger = useCallback(
    async (verger, editingId) => {
      try {
        if (editingId) await vergerService.update(editingId, verger);
        else await vergerService.create(verger);
        toastRef.current.success(editingId ? 'Verger modifié.' : 'Verger ajouté.');
        await loadVergers();
        return { ok: true };
      } catch (err) {
        const failure = saveFailure(err);
        if (failure.message) toastRef.current.error(failure.message);
        return failure;
      }
    },
    [loadVergers]
  );

  return { vergers, varietes, loading, saveVerger };
}
