import React, { useState } from 'react';

import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';
import Modal from '../ui/Modal.jsx';
import Alert from '../ui/Alert.jsx';

/**
 * Generic modal for collecting a text field or a numeric value before confirming an action.
 *
 * @param {boolean}  open
 * @param {string}   title
 * @param {string}   fieldLabel
 * @param {'text'|'number'} [fieldType='text']
 * @param {string}   confirmLabel
 * @param {'primary'|'danger'} [confirmVariant='primary']
 * @param {boolean}  busy
 * @param {string}   [error]
 * @param {(value: string) => void} onSubmit
 * @param {() => void} onClose
 */
export default function ActionModal({
  open,
  title,
  fieldLabel,
  fieldType = 'text',
  confirmLabel,
  confirmVariant = 'primary',
  busy,
  error,
  onSubmit,
  onClose,
}) {
  const [value, setValue] = useState('');
  const [fieldError, setFieldError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) {
      setFieldError('Ce champ est obligatoire.');
      return;
    }
    if (fieldType === 'number' && !(Number(value) > 0)) {
      setFieldError('La valeur doit être un nombre supérieur à 0.');
      return;
    }
    setFieldError('');
    onSubmit(fieldType === 'number' ? Number(value) : value.trim());
  }

  function handleClose() {
    setValue('');
    setFieldError('');
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title={title}>
      <form onSubmit={handleSubmit} className="stack" style={{ padding: 'var(--sp-4)' }}>
        {error && <Alert variant="danger">{error}</Alert>}
        <FormField label={fieldLabel} required error={fieldError}>
          {fieldType === 'number' ? (
            <input
              className="input"
              type="number"
              min="0.1"
              step="0.1"
              inputMode="decimal"
              value={value}
              onChange={(e) => { setValue(e.target.value); setFieldError(''); }}
            />
          ) : (
            <textarea
              className="textarea"
              rows={3}
              value={value}
              onChange={(e) => { setValue(e.target.value); setFieldError(''); }}
            />
          )}
        </FormField>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', justifyContent: 'flex-end' }}>
          <Button type="button" variant="secondary" onClick={handleClose} disabled={busy}>
            Annuler
          </Button>
          <Button type="submit" variant={confirmVariant} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
