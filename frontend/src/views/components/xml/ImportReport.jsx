import React from 'react';

import Badge from '../ui/Badge.jsx';
import Card from '../ui/Card.jsx';
import DataTable from '../ui/DataTable.jsx';
import { formatDateTime } from '../../../utils/format.js';

function Counter({ label, value }) {
  return (
    <div className="rep-counter">
      <span className="rep-count">{value}</span>
      <span className="rep-label">{label}</span>
    </div>
  );
}

/** Result of an import: status, counters and the (collapsible) list of errors. */
export default function ImportReport({ report }) {
  const columns = [
    { key: 'ligne', header: 'Ligne', render: (e) => (e.ligne > 0 ? e.ligne : '—') },
    { key: 'element', header: 'Élément' },
    { key: 'message', header: 'Message' },
  ];
  const rows = report.erreurs.map((e, i) => ({ ...e, id: i }));

  return (
    <Card>
      <div className="stack" aria-live="polite">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center' }}>
          <h3 style={{ fontSize: 'var(--font-size-lg)' }}>Rapport</h3>
          <Badge code={report.statut} />
          <Badge code={report.source} />
          <span style={{ fontSize: 'var(--font-size-sm)' }}>
            {formatDateTime(report.date)}
            {report.fichier ? ` · ${report.fichier}` : ''}
          </span>
        </div>

        <div className="rep-counters">
          <Counter label="créés" value={report.crees} />
          <Counter label="mis à jour" value={report.misAJour} />
          <Counter label="rejetés" value={report.rejetes} />
        </div>

        {rows.length > 0 ? (
          <details open={!report.succes}>
            <summary className="rep-summary">
              {rows.length} erreur{rows.length > 1 ? 's' : ''} / enregistrement{rows.length > 1 ? 's' : ''} rejeté{rows.length > 1 ? 's' : ''}
            </summary>
            <DataTable columns={columns} rows={rows} />
          </details>
        ) : (
          <p>Aucune erreur.</p>
        )}
      </div>
      <style>{`
        .rep-counters { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-3); }
        .rep-counter {
          --rep-strip: var(--c-primary);
          background: var(--c-surface); border: 1px solid var(--c-border); border-top: 6px solid var(--rep-strip);
          border-radius: var(--radius-xl); padding: var(--sp-4) var(--sp-3); text-align: center; box-shadow: var(--shadow);
        }
        .rep-counter:nth-child(2) { --rep-strip: var(--c-secondary); }
        .rep-counter:nth-child(3) { --rep-strip: var(--c-danger); }
        .rep-count { display: block; font-family: var(--font-serif); font-size: clamp(2.25rem, 8vw, 3.5rem); font-weight: 700; line-height: 1.05; color: var(--c-ink); }
        .rep-label { font-size: var(--font-size-sm); font-weight: 700; color: var(--c-muted); text-transform: uppercase; letter-spacing: 0.06em; }
        .rep-summary { cursor: pointer; font-weight: 700; min-height: 44px; display: flex; align-items: center; }
      `}</style>
    </Card>
  );
}
