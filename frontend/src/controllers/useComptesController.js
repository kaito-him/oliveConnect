import { useCallback, useEffect, useRef, useState } from 'react';

import { utilisateurService } from '../services/utilisateurService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { errorMessage } from '../utils/errorMessages.js';
import { statusBadge } from '../utils/statusVariants.js';

const FIELDS = ['nom', 'prenom', 'email', 'telephone', 'commune', 'role', 'motDePasse'];

/** Maps a failed save to field errors (409 / XSD details) or a general message. */
function saveFailure(err) {
  const fieldErrors = {};
  if (err.code === 'EMAIL_ALREADY_USED') {
    fieldErrors.email = 'Cette adresse e-mail est déjà utilisée.';
  } else if (err.code === 'WEAK_PASSWORD') {
    fieldErrors.motDePasse = 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
  } else if (err.status === 422) {
    (err.details || []).forEach((d) => {
      const field = FIELDS.find((f) => d.includes(`'${f}'`) || d.startsWith(`${f} :`));
      if (field && !fieldErrors[field]) fieldErrors[field] = d.replace(/^.*?:\s*/, '');
    });
  }
  return { ok: false, fieldErrors, message: Object.keys(fieldErrors).length ? '' : errorMessage(err) };
}

export function useComptesController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [pending, setPending] = useState([]);
  const [comptes, setComptes] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [comptesLoading, setComptesLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', role: '', statut: '' });
  const [query, setQuery] = useState(''); // debounced filters.q
  const requestId = useRef(0);

  const loadPending = useCallback(async () => {
    try {
      const list = await utilisateurService.list({ statut: 'EN_ATTENTE' });
      // oldest request first
      setPending([...list].sort((a, b) => (a.dateCreation || '').localeCompare(b.dateCreation || '')));
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setPendingLoading(false);
    }
  }, []);

  const loadComptes = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const list = await utilisateurService.list({ q: query, role: filters.role, statut: filters.statut });
      if (id === requestId.current) setComptes(list);
    } catch (err) {
      if (id === requestId.current) toastRef.current.error(errorMessage(err));
    } finally {
      if (id === requestId.current) setComptesLoading(false);
    }
  }, [query, filters.role, filters.statut]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(filters.q.trim()), 300);
    return () => clearTimeout(t);
  }, [filters.q]);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  useEffect(() => {
    loadComptes();
  }, [loadComptes]);

  const setFilter = useCallback((name, value) => setFilters((f) => ({ ...f, [name]: value })), []);

  const reloadAll = useCallback(() => Promise.all([loadPending(), loadComptes()]), [loadPending, loadComptes]);

  /** Runs a status action: success toast + reload, or error toast (backend messages are French). */
  const run = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        toastRef.current.success(successMessage);
        await reloadAll();
        return true;
      } catch (err) {
        toastRef.current.error(errorMessage(err));
        return false;
      }
    },
    [reloadAll]
  );

  const valider = useCallback(
    (c, role) =>
      run(
        () => utilisateurService.valider(c.id, role),
        `Compte de ${c.fullName} validé (${statusBadge(role).label}).`
      ),
    [run]
  );
  const refuser = useCallback(
    (c) => run(() => utilisateurService.refuser(c.id), `Demande de ${c.fullName} refusée.`),
    [run]
  );
  const desactiver = useCallback(
    (c) => run(() => utilisateurService.desactiver(c.id), `Compte de ${c.fullName} désactivé.`),
    [run]
  );
  const reactiver = useCallback(
    (c) => run(() => utilisateurService.reactiver(c.id), `Compte de ${c.fullName} réactivé.`),
    [run]
  );

  /** @returns {Promise<{ok: true} | {ok: false, fieldErrors: object, message: string}>} */
  const saveCompte = useCallback(
    async (compte, editingId) => {
      try {
        if (editingId) await utilisateurService.update(editingId, compte);
        else await utilisateurService.create(compte);
        toastRef.current.success(editingId ? 'Compte modifié.' : 'Compte créé.');
        await reloadAll();
        return { ok: true };
      } catch (err) {
        const failure = saveFailure(err);
        if (failure.message) toastRef.current.error(failure.message);
        return failure;
      }
    },
    [reloadAll]
  );

  return {
    pending,
    comptes,
    pendingLoading,
    comptesLoading,
    filters,
    setFilter,
    valider,
    refuser,
    desactiver,
    reactiver,
    saveCompte,
  };
}
