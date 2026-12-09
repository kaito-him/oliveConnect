import React from 'react';
import { FiCheck } from 'react-icons/fi';

/**
 * Progress header of the wizard. A step already reached can be clicked to go back to it.
 * @param {{id: number, label: string}[]} steps
 * @param {number} current  id of the current step
 * @param {(id: number) => void} onSelect
 */
export default function StepperHeader({ steps, current, onSelect }) {
  return (
    <nav aria-label="Étapes de la planification">
      <ol className="stepper">
        {steps.map((s) => {
          const done = s.id < current;
          const active = s.id === current;
          return (
            <li key={s.id} className="stepper-item">
              <button
                type="button"
                className={`stepper-btn${active ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                aria-current={active ? 'step' : undefined}
                disabled={!done}
                onClick={() => onSelect(s.id)}
              >
                <span className="stepper-num" aria-hidden="true">
                  {done ? <FiCheck /> : s.id}
                </span>
                <span className="stepper-label">
                  <span className="sr-only">Étape {s.id} sur {steps.length} : </span>
                  {s.label}
                  {done && <span className="sr-only"> (terminée)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <style>{`
        .stepper { list-style: none; display: flex; align-items: flex-start; gap: 0; padding: var(--sp-4) var(--sp-5); margin: 0;
          background: var(--grad-grove); border-radius: var(--radius-xl); box-shadow: var(--shadow); }
        .stepper-item { position: relative; flex: 1 1 0; min-width: 0; }
        /* Connecting line, running from this circle to the next one */
        .stepper-item:not(:last-child)::after { content: ''; position: absolute; top: 21px; left: calc(50% + 24px);
          right: calc(-50% + 24px); height: 2px; background: rgb(251 249 202 / 0.35); }
        .stepper-item:has(.is-done):not(:last-child)::after { background: var(--c-primary); }
        .stepper-btn { width: 100%; min-height: 44px; display: flex; flex-direction: column; align-items: center; gap: var(--sp-2);
          padding: 0 var(--sp-1); background: transparent; color: var(--c-bg); border: 0; text-align: center; font: inherit;
          font-size: var(--font-size-sm); }
        .stepper-btn:not(:disabled) { cursor: pointer; }
        .stepper-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--radius); }
        .stepper-btn.is-active { font-weight: 700; color: var(--c-accent); }
        .stepper-btn:disabled { opacity: 1; }
        .stepper-num { flex: none; width: 44px; height: 44px; border-radius: var(--radius-full); display: inline-flex;
          align-items: center; justify-content: center; font-family: var(--font-serif); font-weight: 700; font-size: var(--font-size-lg);
          background: transparent; color: var(--c-bg); border: 2px solid var(--c-bg); position: relative; z-index: 1; }
        .stepper-btn.is-done .stepper-num { background: var(--c-primary); border-color: var(--c-primary); color: var(--c-ink); }
        .stepper-btn.is-active .stepper-num { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-ink);
          box-shadow: 0 0 0 3px var(--c-ink-deep), 0 0 0 5px var(--c-accent); }
        .stepper-label { line-height: var(--line-height-tight); overflow-wrap: anywhere; }
        /* Narrow screens: only the current label stays visible (still read out by screen readers) */
        @media (max-width: 479px) {
          .stepper { padding: var(--sp-3); }
          .stepper-btn:not(.is-active) .stepper-label { position: absolute; width: 1px; height: 1px; overflow: hidden;
            clip: rect(0, 0, 0, 0); white-space: nowrap; }
          .stepper-btn.is-active .stepper-label { position: absolute; left: 0; right: 0; top: 52px; text-align: center; }
          .stepper { padding-bottom: calc(var(--sp-3) + 28px); }
        }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
          clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
      `}</style>
    </nav>
  );
}
