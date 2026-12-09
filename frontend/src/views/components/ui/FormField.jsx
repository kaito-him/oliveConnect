import React, { useId } from 'react';

/**
 * Wraps a form control with a label, hint, and error message.
 * Wires aria-describedby and aria-invalid automatically.
 *
 * @param {string}  label        Visible label text.
 * @param {boolean} [required]   Shows a * marker and aria required.
 * @param {string}  [hint]       Helper text shown below the control.
 * @param {string}  [error]      Validation error message.
 * @param {React.ReactNode} children  The form control (input, select, …).
 */
export default function FormField({ label, required, hint, error, children, className = '' }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const control = React.Children.only(children);
  const cloned = React.cloneElement(control, {
    id: control.props.id || id,
    'aria-describedby': describedBy,
    'aria-invalid': error ? 'true' : undefined,
    'aria-required': required ? 'true' : undefined,
    required: required,
  });

  return (
    <div className={`field ${className}`}>
      <label htmlFor={control.props.id || id}>
        {label}
        {required && (
          <span aria-hidden="true" style={{ color: 'var(--c-danger)', marginLeft: '2px' }}>
            *
          </span>
        )}
      </label>
      {cloned}
      {hint && !error && (
        <span id={hintId} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
