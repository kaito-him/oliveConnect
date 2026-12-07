import React, { useState } from 'react';

import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';
import Modal from '../ui/Modal.jsx';

/**
 * Modal with a mandatory textarea (reason of a refusal, or message of a complement request).
 * Mount it only while open so the text starts empty each time.
 *
 * @param {string} title
 * @param {string} fieldLabel
 * @param {string} confirmLabel
 * @param {'danger'|'primary'} [confirmVariant]
 * @param {boolean} busy
 * @param {(text: string) => void} onSubmit
 * @param {() => void} onClose
 */
export default function DecisionModal({ title, fieldLabel, confirmLabel, confirmVariant = 'danger', busy, onSubmit, onClose }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setError('Ce champ est obligatoire.');
      return;
    }
    onSubmit(text.trim());
  }

  return (
    <Modal open onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} noValidate className="stack">
        <FormField label={fieldLabel} required error={error}>
          <textarea
            className="textarea"
            rows={4}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
          />
        </FormField>
        <div className="modal-footer">
          <Button type="button" variant="ghost" onClick={onClose}>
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
