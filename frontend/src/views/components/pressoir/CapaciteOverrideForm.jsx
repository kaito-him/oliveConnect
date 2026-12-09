import React, { useState } from 'react';

import { Pressoir } from '../../../models/Pressoir.js';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';

/**
 * Adds or replaces the capacity of one day.
 * @param {string} minDate  today (YYYY-MM-DD)
 * @param {string} maxDate  today + 120 days
 * @param {(date: string, kg: string) => Promise<{ok: boolean}>} onSubmit
 */
export default function CapaciteOverrideForm({ minDate, maxDate, onSubmit }) {
  const [date, setDate] = useState('');
  const [kg, setKg] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const clientErrors = Pressoir.validateOverride(date, kg, minDate, maxDate);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const result = await onSubmit(date, kg);
    setSubmitting(false);
    if (result.ok) {
      setDate('');
      setKg('');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="stack">
      <div className="grid-2">
        <FormField label="Date" required error={errors.date}>
          <input
            className="input"
            type="date"
            min={minDate}
            max={maxDate}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setErrors((p) => ({ ...p, date: undefined }));
            }}
          />
        </FormField>
        <FormField label="Capacité du jour (kg)" required hint="0 = pressoir fermé" error={errors.kg}>
          <input
            className="input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={kg}
            onChange={(e) => {
              setKg(e.target.value);
              setErrors((p) => ({ ...p, kg: undefined }));
            }}
          />
        </FormField>
      </div>
      <div>
        <Button type="submit" loading={submitting}>
          Enregistrer la capacité du jour
        </Button>
      </div>
    </form>
  );
}
