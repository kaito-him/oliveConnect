import React from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

/**
 * Reusable confirm / cancel dialog.
 *
 * @param {boolean}  open
 * @param {function} onClose
 * @param {function} onConfirm
 * @param {string}   title
 * @param {string}   [confirmLabel='Confirmer']
 * @param {'danger'|'primary'} [confirmVariant='danger']
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  confirmLabel = 'Confirmer',
  confirmVariant = 'danger',
  children,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div style={{ marginBottom: 'var(--sp-6)' }}>{children}</div>
      <div className="modal-footer">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
