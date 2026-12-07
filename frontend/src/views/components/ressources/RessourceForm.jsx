import React, { useId, useState } from 'react';

import { Benne } from '../../../models/Benne.js';
import { Ouvrier } from '../../../models/Ouvrier.js';
import { ETATS, Tracteur } from '../../../models/Tracteur.js';
import { statusBadge } from '../../../utils/statusVariants.js';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';

const MODELS = { ouvriers: Ouvrier, tracteurs: Tracteur, bennes: Benne };

/** Accessible on/off switch (role="switch") with a visible label. */
function Switch({ checked, onChange, label }) {
  const id = useId();
  return (
    <div className="res-switch-row">
      <span id={id} className="res-switch-label">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        className="res-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="res-switch-knob" aria-hidden="true" />
      </button>
      <span aria-hidden="true" className="res-switch-state">
        {checked ? 'Oui' : 'Non'}
      </span>
      <style>{`
        .res-switch-row { display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; }
        .res-switch-label { font-size: var(--font-size-sm); font-weight: 600; }
        .res-switch-state { font-size: var(--font-size-sm); min-width: 2.5ch; }
        .res-switch {
          position: relative; width: 52px; height: 32px; padding: 0; flex-shrink: 0;
          border: 1px solid var(--c-border); border-radius: var(--radius-full);
          background: var(--c-surface); cursor: pointer; transition: background var(--transition);
        }
        .res-switch[aria-checked="true"] { background: var(--c-primary); border-color: var(--c-primary); }
        .res-switch-knob {
          position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%;
          background: var(--c-ink); transition: transform var(--transition);
        }
        .res-switch[aria-checked="true"] .res-switch-knob { transform: translateX(20px); background: var(--c-accent); }
        @media (prefers-reduced-motion: reduce) {
          .res-switch, .res-switch-knob { transition: none; }
        }
      `}</style>
    </div>
  );
}

/**
 * Create / edit form; the fields adapt to the resource type. Rendered inside a <Modal> by the page.
 * @param {'ouvriers'|'tracteurs'|'bennes'} type
 * @param {object|null} ressource  null = creation
 * @param {(values) => Promise<{ok: boolean, fieldErrors?: object}>} onSubmit
 */
export default function RessourceForm({ type, ressource, onSubmit, onCancel }) {
  const Model = MODELS[type];
  const editing = !!ressource;
  const [values, setValues] = useState(() => new Model(ressource || {}));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (name, value) => {
    setValues((v) => Object.assign(new Model(v), { [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };
  const bind = (name) => ({ name, value: values[name], onChange: (e) => set(name, e.target.value) });

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const clientErrors = Model.validate(values);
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

  const etatField = (
    <FormField label="État" required error={errors.etat}>
      <select className="select" {...bind('etat')}>
        {ETATS.map((e) => (
          <option key={e} value={e}>
            {statusBadge(e).label}
          </option>
        ))}
      </select>
    </FormField>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="stack">
      {type === 'ouvriers' && (
        <>
          <FormField label="Nom" required error={errors.nom}>
            <input className="input" type="text" autoComplete="off" {...bind('nom')} />
          </FormField>
          <FormField label="Téléphone" required hint="8 à 15 caractères : chiffres, espaces ou +." error={errors.telephone}>
            <input className="input" type="tel" autoComplete="off" {...bind('telephone')} />
          </FormField>
        </>
      )}
      {type === 'tracteurs' && (
        <>
          <FormField label="Immatriculation" required hint="3 à 15 caractères : lettres, chiffres, espaces ou tirets." error={errors.immatriculation}>
            <input className="input" type="text" autoComplete="off" {...bind('immatriculation')} />
          </FormField>
          {etatField}
        </>
      )}
      {type === 'bennes' && (
        <>
          <FormField label="Code" required error={errors.code}>
            <input className="input" type="text" autoComplete="off" {...bind('code')} />
          </FormField>
          <FormField label="Capacité (kg)" required hint="Entre 100 et 5000 kg." error={errors.capaciteKg}>
            <input className="input" type="text" inputMode="numeric" autoComplete="off" {...bind('capaciteKg')} />
          </FormField>
          {etatField}
        </>
      )}

      <Switch label="Disponible" checked={values.disponible} onChange={(v) => set('disponible', v)} />

      <div className="modal-footer">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" loading={submitting}>
          {editing ? 'Enregistrer' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
}
