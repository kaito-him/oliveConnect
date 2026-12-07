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
        .stepper { list-style: none; display: grid; grid-template-columns: 1fr; gap: var(--sp-2); padding: 0; margin: 0; }
        @media (min-width: 768px) { .stepper { grid-template-columns: repeat(4, 1fr); } }
        .stepper-btn { width: 100%; min-height: 44px; display: flex; align-items: center; gap: var(--sp-3);
          padding: var(--sp-2) var(--sp-3); background: var(--c-surface); color: var(--c-ink);
          border: 1px solid var(--c-border); border-radius: var(--radius); text-align: left; font: inherit; }
        .stepper-btn:not(:disabled) { cursor: pointer; }
        .stepper-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
        .stepper-btn.is-active { background: var(--c-accent); border: 2px solid var(--c-primary); font-weight: 700; }
        .stepper-btn.is-done { background: var(--c-secondary); }
        .stepper-btn:disabled:not(.is-active) { opacity: 0.75; }
        .stepper-num { flex: none; width: 28px; height: 28px; border-radius: var(--radius-full); display: inline-flex;
          align-items: center; justify-content: center; background: var(--c-surface); border: 1px solid var(--c-primary);
          font-weight: 700; font-size: var(--font-size-sm); }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
          clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
      `}</style>
    </nav>
  );
}
