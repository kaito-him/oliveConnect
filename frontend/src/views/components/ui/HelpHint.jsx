import React, { useState, useRef, useId } from 'react';
import { FiInfo } from 'react-icons/fi';

/**
 * ⓘ button that toggles a contextual tooltip below it.
 * @param {string} text  The hint text to display.
 */
export default function HelpHint({ text }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btnRef = useRef(null);

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        ref={btnRef}
        type="button"
        aria-label="Aide"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        style={{
          background: 'none',
          border: '1px solid var(--c-border)',
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          minWidth: '24px',
          cursor: 'pointer',
          fontSize: 'var(--font-size-xs)',
          fontWeight: 700,
          color: 'var(--c-primary-deep)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          verticalAlign: 'middle',
        }}
      >
        <FiInfo />
      </button>
      {open && (
        <div
          id={id}
          role="tooltip"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            background: 'var(--c-ink)',
            color: 'var(--c-bg)',
            fontSize: 'var(--font-size-xs)',
            padding: 'var(--sp-2) var(--sp-3)',
            borderRadius: 'var(--radius)',
            maxWidth: '240px',
            whiteSpace: 'normal',
            lineHeight: '1.4',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {text}
        </div>
      )}
    </span>
  );
}
