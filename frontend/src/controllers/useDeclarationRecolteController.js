import { useCallback, useEffect, useRef, useState } from 'react';

import { recolteService } from '../services/recolteService.js';
import { vergerService } from '../services/vergerService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

const FIELDS = ['vergerId', 'dateSouhaitee', 'motif', 'quantiteEstimeeKg'];

/** Translates the backend's 422 detail lines into field errors. */
function fieldErrorsFrom(err) {
  const fieldErrors = {};
  (err.details || []).forEach((d) => {
    if (d === 'date passée') fieldErrors.dateSouhaitee = 'La date souhaitée est passée : choisissez aujourd\'hui ou plus tard.';
    else if (d === 'quantité négative ou nulle') fieldErrors.quantiteEstimeeKg = 'La quantité estimée doit être supérieure à 0.';
    else {
      const field = FIELDS.find((f) => d.includes(`'${f}'`) || d.startsWith(`${f} :`));
      if (field && !fieldErrors[field]) fieldErrors[field] = d.replace(/^.*?:\s*/, '');
    }
  });
  return fieldErrors;
}

/**
 * @param {string} [initialVergerId]  preselected verger (?vergerId=)
 */
export function useDeclarationRecolteController(initialVergerId = '') {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [vergers, setVergers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [conflictId, setConflictId] = useState(null); // id of the récolte already active on the verger
  const [generalError, setGeneralError] = useState('');
  const [confirmation, setConfirmation] = useState(null); // the declared Recolte

  useEffect(() => {
    let cancelled = false;
    vergerService
      .list()
      .then((list) => {
        if (!cancelled) setVergers(list);
      })
      .catch((err) => {
        if (!cancelled) setGeneralError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const clearFeedback = useCallback(() => {
    setFieldErrors({});
    setConflictId(null);
    setGeneralError('');
  }, []);

  /** @returns {Promise<boolean>} true when the declaration was registered */
  const declarer = useCallback(
    async (recolte) => {
      clearFeedback();
      setSubmitting(true);
      try {
        const created = await recolteService.declarer(recolte);
        setConfirmation(created);
        toastRef.current.success('Votre récolte a été déclarée.');
        return true;
      } catch (err) {
        if (err.code === 'RECOLTE_ACTIVE') {
          setConflictId(err.details?.[0] || '');
        } else {
          const errors = err.status === 422 ? fieldErrorsFrom(err) : {};
          setFieldErrors(errors);
          if (Object.keys(errors).length === 0) setGeneralError(errorMessage(err));
        }
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [clearFeedback]
  );

  const reset = useCallback(() => {
    setConfirmation(null);
    clearFeedback();
  }, [clearFeedback]);

  return {
    vergers,
    loading,
    submitting,
    fieldErrors,
    setFieldErrors,
    conflictId,
    generalError,
    confirmation,
    initialVergerId: vergers.some((v) => v.id === initialVergerId) ? initialVergerId : '',
    declarer,
    reset,
  };
}
