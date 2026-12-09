import { useCallback, useEffect, useRef, useState } from 'react';

import { ressourceService } from '../services/ressourceService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

const FIELDS = ['nom', 'telephone', 'immatriculation', 'code', 'capaciteKg', 'etat'];
const TYPES = ['ouvriers', 'tracteurs', 'bennes'];

const LABELS = {
  ouvriers: { added: 'Ouvrier ajouté.', edited: 'Ouvrier modifié.' },
  tracteurs: { added: 'Tracteur ajouté.', edited: 'Tracteur modifié.' },
  bennes: { added: 'Benne ajoutée.', edited: 'Benne modifiée.' },
};

/** Maps a failed save to field errors (409 duplicate / 422 details) or a general message. */
function saveFailure(err) {
  const fieldErrors = {};
  if (err.code === 'TRACTEUR_DUPLICATE') {
    fieldErrors.immatriculation = 'Un tracteur avec cette immatriculation existe déjà.';
  } else if (err.code === 'BENNE_DUPLICATE') {
    fieldErrors.code = 'Une benne avec ce code existe déjà.';
  } else if (err.status === 422) {
    (err.details || []).forEach((d) => {
      const field = FIELDS.find((f) => d.includes(`'${f}'`) || d.startsWith(`${f} :`));
      if (field && !fieldErrors[field]) fieldErrors[field] = d.replace(/^.*?:\s*/, '');
    });
  }
  return { ok: false, fieldErrors, message: Object.keys(fieldErrors).length ? '' : errorMessage(err) };
}

export function useRessourcesController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [data, setData] = useState({ ouvriers: [], tracteurs: [], bennes: [] });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (type) => {
    try {
      const list = await ressourceService.list(type);
      setData((d) => ({ ...d, [type]: list }));
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all(TYPES.map(load)).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  /** @returns {Promise<{ok: true} | {ok: false, fieldErrors: object, message: string}>} */
  const save = useCallback(
    async (type, values, editingId) => {
      try {
        if (editingId) await ressourceService.update(type, editingId, values);
        else await ressourceService.create(type, values);
        toastRef.current.success(editingId ? LABELS[type].edited : LABELS[type].added);
        await load(type);
        return { ok: true };
      } catch (err) {
        const failure = saveFailure(err);
        if (failure.message) toastRef.current.error(failure.message);
        return failure;
      }
    },
    [load]
  );

  /** Activates / deactivates a resource. @returns {Promise<boolean>} */
  const setDisponible = useCallback(
    async (type, id, disponible) => {
      try {
        await ressourceService.setDisponible(type, id, disponible);
        toastRef.current.success(disponible ? 'Ressource activée.' : 'Ressource désactivée.');
        await load(type);
        return true;
      } catch (err) {
        toastRef.current.error(errorMessage(err));
        return false;
      }
    },
    [load]
  );

  return { data, loading, save, setDisponible };
}
