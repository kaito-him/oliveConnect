import { useCallback, useState } from 'react';
import { useAuth } from './AuthController.jsx';
import { authService } from '../services/authService.js';

const EMPTY = {
  email: '',
  ancienMotDePasse: '',
  nouveauMotDePasse: '',
  confirmMotDePasse: '',
};

function passwordStrength(pwd) {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8)                   score++;
  if (/[A-Z]/.test(pwd))                 score++;
  if (/[0-9]/.test(pwd))                 score++;
  if (/[^A-Za-z0-9]/.test(pwd))         score++;
  return score; // 0–4
}

/** Returns true when the value passes its own rule, ignoring empty-optional fields. */
function validateField(name, values) {
  const v = values[name];
  switch (name) {
    case 'email':
      if (!v) return null; // optional
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Adresse e-mail invalide.';
    case 'ancienMotDePasse':
      if (!values.nouveauMotDePasse) return null; // only required when changing password
      return v ? null : 'Le mot de passe actuel est requis.';
    case 'nouveauMotDePasse':
      if (!v) return null; // optional
      if (v.length < 8) return 'Au moins 8 caractères.';
      if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return 'Doit contenir au moins une lettre et un chiffre.';
      return null;
    case 'confirmMotDePasse':
      if (!values.nouveauMotDePasse) return null; // only required when changing password
      return v === values.nouveauMotDePasse ? null : 'Les mots de passe ne correspondent pas.';
    default:
      return null;
  }
}

export function useProfilController() {
  const { user, login } = useAuth();

  const [values, setValues]       = useState({ ...EMPTY, email: user?.email ?? '' });
  const [touched, setTouched]     = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]     = useState(false);
  const [formError, setFormError] = useState(null);

  const setField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
    setFormError(null);
  }, []);

  const onBlur = useCallback((name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  }, []);

  // Compute errors for every field (only shown when the field has been touched).
  const errors = Object.fromEntries(
    Object.keys(EMPTY).map((name) => [name, validateField(name, values)])
  );
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).map(([k, v]) => [k, touched[k] ? v : null])
  );

  const strength = passwordStrength(values.nouveauMotDePasse);

  const submit = useCallback(
    async (e) => {
      e.preventDefault();
      // Touch all fields to reveal any errors.
      setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])));

      const hasErrors = Object.values(errors).some(Boolean);
      if (hasErrors) return;

      const changeEmail    = values.email.trim() !== '' && values.email.trim() !== user?.email;
      const changePassword = values.nouveauMotDePasse.trim() !== '';

      if (!changeEmail && !changePassword) {
        setFormError("Aucune modification. Changez l'e-mail ou saisissez un nouveau mot de passe.");
        return;
      }

      setSubmitting(true);
      setFormError(null);
      try {
        await authService.updateProfile({
          email:            changeEmail    ? values.email.trim()              : undefined,
          ancienMotDePasse: changePassword ? values.ancienMotDePasse          : undefined,
          nouveauMotDePasse: changePassword ? values.nouveauMotDePasse        : undefined,
        });
        setSuccess(true);
        // Reset password fields but keep the (possibly updated) email.
        setValues((prev) => ({
          ...EMPTY,
          email: changeEmail ? values.email.trim() : prev.email,
        }));
        setTouched({});
      } catch (err) {
        const msg = err?.message || 'Une erreur est survenue.';
        setFormError(msg);
      } finally {
        setSubmitting(false);
      }
    },
    [errors, values, user]
  );

  const STRENGTH_TEXT = [
    '',
    'Force : très faible. Ajoutez des majuscules, chiffres et symboles.',
    'Force : faible. Ajoutez des majuscules, chiffres et symboles.',
    'Force : correcte. Vous pouvez faire mieux.',
    'Force : forte.',
  ];

  return {
    values,
    errors: visibleErrors,
    strength,
    strengthText: STRENGTH_TEXT[strength] || '',
    formError,
    success,
    submitting,
    setField,
    onBlur,
    submit,
    user,
  };
}
