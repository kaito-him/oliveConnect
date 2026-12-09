import React, { useState } from 'react';

import { Compte, ROLES } from '../../../models/Compte.js';
import { statusBadge } from '../../../utils/statusVariants.js';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';

/**
 * Create / edit form. Rendered inside a <Modal> by the page.
 * @param {Compte|null} compte    null = creation; otherwise the account being edited (email read-only)
 * @param {(c: Compte) => Promise<{ok: boolean, fieldErrors?: object}>} onSubmit
 * @param {() => void} onCancel
 */
export default function CompteForm({ compte, onSubmit, onCancel }) {
  const editing = !!compte;
  const [values, setValues] = useState(() => new Compte(compte || {}));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => {
      const value = e.target.value;
      setValues((v) => Object.assign(new Compte(v), { [name]: value }));
      setErrors((prev) => {
        if (!prev[name]) return prev;
        const { [name]: _removed, ...rest } = prev;
        return rest;
      });
    },
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const clientErrors = Compte.validate(values, !editing);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    const result = await onSubmit(values);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setSubmitting(false);
    }
    // on success the page closes the modal
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="stack">
      <div className="grid-2">
        <FormField label="Nom" required error={errors.nom}>
          <input className="input" type="text" autoComplete="off" {...bind('nom')} />
        </FormField>
        <FormField label="Prénom" required error={errors.prenom}>
          <input className="input" type="text" autoComplete="off" {...bind('prenom')} />
        </FormField>
      </div>

      <FormField
        label="Adresse e-mail"
        required
        hint={editing ? "L'adresse e-mail ne peut pas être modifiée." : undefined}
        error={errors.email}
      >
        <input
          className="input"
          type="email"
          autoComplete="off"
          readOnly={editing}
          style={editing ? { background: 'var(--c-bg)' } : undefined}
          {...bind('email')}
        />
      </FormField>

      <FormField label="Téléphone" required error={errors.telephone}>
        <input className="input" type="tel" autoComplete="off" {...bind('telephone')} />
      </FormField>

      <FormField label="Commune" hint="Facultatif." error={errors.commune}>
        <input className="input" type="text" autoComplete="off" {...bind('commune')} />
      </FormField>

      <FormField label="Profil" required error={errors.role}>
        <select className="select" {...bind('role')}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {statusBadge(r).label}
            </option>
          ))}
        </select>
      </FormField>

      {!editing && (
        <FormField
          label="Mot de passe"
          required
          hint="8 caractères minimum, avec au moins une lettre et un chiffre."
          error={errors.motDePasse}
        >
          <input className="input" type="password" autoComplete="new-password" {...bind('motDePasse')} />
        </FormField>
      )}

      <div className="modal-footer">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" loading={submitting}>
          {editing ? 'Enregistrer' : 'Créer le compte'}
        </Button>
      </div>
    </form>
  );
}
