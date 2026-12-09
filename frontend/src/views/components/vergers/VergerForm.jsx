import React, { useState } from 'react';

import { Verger } from '../../../models/Verger.js';
import LocationPicker from '../map/LocationPicker.jsx';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';

/**
 * Create / edit form. Rendered inside a <Modal> by the page.
 * @param {Verger|null} verger  null = creation
 * @param {{id: string, nom: string}[]} varietes  active varieties
 * @param {(v: Verger) => Promise<{ok: boolean, fieldErrors?: object}>} onSubmit
 * @param {() => void} onCancel
 */
export default function VergerForm({ verger, varietes, onSubmit, onCancel }) {
  const editing = !!verger;
  const [values, setValues] = useState(() => new Verger(verger || {}));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const clearErrors = (names) =>
    setErrors((prev) => {
      if (!names.some((n) => prev[n])) return prev;
      const next = { ...prev };
      names.forEach((n) => delete next[n]);
      return next;
    });

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => {
      const value = e.target.value;
      setValues((v) => Object.assign(new Verger(v), { [name]: value }));
      clearErrors([name]);
    },
  });

  function handlePick(lat, lng) {
    setValues((v) => Object.assign(new Verger(v), { latitude: lat, longitude: lng }));
    clearErrors(['latitude', 'longitude']);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const clientErrors = Verger.validate(values);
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
      <FormField label="Nom du verger" required error={errors.nom}>
        <input className="input" type="text" autoComplete="off" {...bind('nom')} />
      </FormField>

      <FormField label="Parcelle" required error={errors.parcelle}>
        <input className="input" type="text" autoComplete="off" {...bind('parcelle')} />
      </FormField>

      <FormField label="Variété" required error={errors.varieteId}>
        <select className="select" {...bind('varieteId')}>
          <option value="">Choisir une variété…</option>
          {varietes.map((v) => (
            <option key={v.id} value={v.id}>
              {v.nom}
            </option>
          ))}
        </select>
      </FormField>

      <div className="grid-2">
        <FormField label="Superficie (ha)" required error={errors.superficieHa}>
          <input className="input" type="text" inputMode="decimal" autoComplete="off" {...bind('superficieHa')} />
        </FormField>
        <FormField label="Nombre d'arbres" hint="Facultatif." error={errors.nombreArbres}>
          <input className="input" type="text" inputMode="numeric" autoComplete="off" {...bind('nombreArbres')} />
        </FormField>
      </div>

      <fieldset style={{ border: 'none', padding: 0, minWidth: 0 }} className="stack stack-sm">
        <legend style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--font-size-lg)', fontWeight: 600, marginBottom: 'var(--sp-2)' }}>Position du verger</legend>
        <LocationPicker latitude={values.latitude} longitude={values.longitude} onChange={handlePick} />
        <div className="grid-2">
          <FormField label="Latitude" required error={errors.latitude}>
            <input className="input" type="text" inputMode="decimal" autoComplete="off" {...bind('latitude')} />
          </FormField>
          <FormField label="Longitude" required error={errors.longitude}>
            <input className="input" type="text" inputMode="decimal" autoComplete="off" {...bind('longitude')} />
          </FormField>
        </div>
      </fieldset>

      <div className="modal-footer">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" loading={submitting}>
          {editing ? 'Enregistrer' : 'Ajouter le verger'}
        </Button>
      </div>
    </form>
  );
}
