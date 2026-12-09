import { useCallback, useMemo, useState } from 'react';

import { InscriptionForm } from '../models/InscriptionForm.js';
import { inscriptionService } from '../services/inscriptionService.js';
import { errorMessage } from '../utils/errorMessages.js';

// Same rules as resources/xsd/inscription.xsd (+ the letter/digit rule of the service).
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9+ ]{8,15}$/;

const FIELDS = ['nom', 'prenom', 'email', 'telephone', 'commune', 'motDePasse', 'confirmation', 'accepte'];

export function validate(v) {
  const errors = {};
  const nom = v.nom.trim();
  const prenom = v.prenom.trim();

  if (nom.length < 2 || nom.length > 60) errors.nom = 'Le nom doit contenir entre 2 et 60 caractères.';
  if (prenom.length < 2 || prenom.length > 60) errors.prenom = 'Le prénom doit contenir entre 2 et 60 caractères.';
  if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Saisissez une adresse e-mail valide.';
  if (!PHONE_RE.test(v.telephone.trim())) {
    errors.telephone = 'Le téléphone doit contenir 8 à 15 caractères : chiffres, espaces ou +.';
  }
  if (v.motDePasse.length < 8) {
    errors.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères.';
  } else if (!/\p{L}/u.test(v.motDePasse) || !/\d/.test(v.motDePasse)) {
    errors.motDePasse = 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
  }
  if (v.confirmation !== v.motDePasse) errors.confirmation = 'Les deux mots de passe ne correspondent pas.';
  if (!v.accepte) errors.accepte = "Vous devez accepter les conditions d'adhésion.";
  return errors;
}

/** Indicative strength only; the real rule is the validation above. */
export function passwordStrength(pwd) {
  if (!pwd) return { level: 0, label: '' };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/\p{L}/u.test(pwd) && /\d/.test(pwd)) score++;
  if (/\p{Lu}/u.test(pwd) && /\p{Ll}/u.test(pwd)) score++;
  if (/[^\p{L}\d\s]/u.test(pwd)) score++;
  if (pwd.length < 8 || !/\p{L}/u.test(pwd) || !/\d/.test(pwd)) return { level: 1, label: 'Faible' };
  return score >= 4 ? { level: 3, label: 'Fort' } : { level: 2, label: 'Moyen' };
}

/** Maps XSD / business error details to the field they talk about. */
function fieldErrorsFromApi(err) {
  const mapped = {};
  if (err.status === 409 && err.code === 'EMAIL_ALREADY_USED') {
    mapped.email = 'Cette adresse e-mail est déjà utilisée.';
    return mapped;
  }
  if (err.code === 'WEAK_PASSWORD') {
    mapped.motDePasse = 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
    return mapped;
  }
  if (err.status === 422) {
    (err.details || []).forEach((d) => {
      const field = FIELDS.find((f) => f !== 'accepte' && f !== 'confirmation' && d.includes(`'${f}'`));
      if (field && !mapped[field]) mapped[field] = d.replace(/^.*?:\s*/, '');
    });
  }
  return mapped;
}

export function useInscriptionController() {
  const [values, setValues] = useState(() => new InscriptionForm());
  const [touched, setTouched] = useState({});
  const [apiErrors, setApiErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const clientErrors = useMemo(() => validate(values), [values]);

  // Client errors show once the field was left (or a submit was attempted); API errors show at once.
  const errors = useMemo(() => {
    const shown = {};
    Object.keys(clientErrors).forEach((f) => {
      if (touched[f]) shown[f] = clientErrors[f];
    });
    return { ...shown, ...apiErrors };
  }, [clientErrors, touched, apiErrors]);

  const strength = useMemo(() => passwordStrength(values.motDePasse), [values.motDePasse]);

  const setField = useCallback((name, value) => {
    setValues((prev) => Object.assign(new InscriptionForm(prev), { [name]: value }));
    setApiErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  const onBlur = useCallback((name) => setTouched((t) => ({ ...t, [name]: true })), []);

  const submit = useCallback(
    async (e) => {
      e?.preventDefault();
      if (submitting) return;
      setFormError('');
      setApiErrors({});
      if (Object.keys(clientErrors).length > 0) {
        setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
        return;
      }
      setSubmitting(true);
      try {
        await inscriptionService.register(values);
        setDone(true);
      } catch (err) {
        const mapped = fieldErrorsFromApi(err);
        if (Object.keys(mapped).length > 0) {
          setApiErrors(mapped);
        } else {
          setFormError(errorMessage(err));
        }
      } finally {
        setSubmitting(false);
      }
    },
    [clientErrors, submitting, values]
  );

  return { values, errors, strength, formError, submitting, done, setField, onBlur, submit };
}
