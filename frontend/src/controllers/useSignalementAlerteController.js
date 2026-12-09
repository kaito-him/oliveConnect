import { useCallback, useEffect, useRef, useState } from 'react';

import { alerteService } from '../services/alerteService.js';
import { typeAlerteService } from '../services/typeAlerteService.js';
import { vergerService } from '../services/vergerService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';

/**
 * Controller for SignalerAlertePage.
 */
export function useSignalementAlerteController() {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [vergers, setVergers] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([vergerService.list(), typeAlerteService.list()])
      .then(([vList, tList]) => {
        if (cancelled) return;
        setVergers(vList);
        setTypes(tList);
      })
      .catch((err) => {
        if (!cancelled) setGeneralError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const clearFeedback = useCallback(() => {
    setFieldErrors({});
    setGeneralError('');
  }, []);

  const signaler = useCallback(
    async (alerte) => {
      clearFeedback();
      setSubmitting(true);
      try {
        const created = await alerteService.signaler(alerte);
        setConfirmation(created);
        toastRef.current.success('Alerte signalée avec succès.');
        return true;
      } catch (err) {
        if (err.status === 422) {
          const errors = {};
          (err.details || []).forEach((d) => {
            if (d.startsWith('typeCode')) errors.typeCode = "Le type d'alerte est invalide.";
            else if (d.startsWith('description')) errors.description = d.replace(/^.*?:\s*/, '');
            else if (d.includes('latitude') || d.includes('longitude')) errors.position = 'Position invalide.';
          });
          if (Object.keys(errors).length > 0) setFieldErrors(errors);
          else setGeneralError(errorMessage(err));
        } else {
          setGeneralError(errorMessage(err));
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
    types,
    loading,
    submitting,
    fieldErrors,
    setFieldErrors,
    generalError,
    confirmation,
    signaler,
    reset,
  };
}
