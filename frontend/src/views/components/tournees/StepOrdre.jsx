import React from 'react';

import '../../../styles/planning.css';
import { formatKg } from '../../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Spinner from '../ui/Spinner.jsx';

/**
 * Step 2 — proposed order of passage, with manual reordering and warnings.
 * @param {object[]} items  proposition items in the current order
 * @param {string[]} avertissements
 * @param {boolean} loading
 * @param {number} volumeKg
 * @param {(index: number, delta: number) => void} onMove
 */
export default function StepOrdre({ items, avertissements, loading, volumeKg, onMove }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="stack">
      {avertissements.length > 0 && (
        <Alert variant="warning" title="Avertissements">
          <ul style={{ paddingLeft: 'var(--sp-5)' }}>
            {avertissements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Alert>
      )}

      <p style={{ color: 'var(--c-muted)' }}>
        Ordre proposé : demandes urgentes, puis maturité décroissante, puis plus proche voisin depuis la coopérative.
        Vous pouvez le modifier avec les flèches.
      </p>

      <ol className="stack stack-sm" style={{ listStyle: 'none', padding: 0 }} aria-label="Ordre de passage">
        {items.map((item, index) => (
          <li
            key={item.recolteId}
            className={`card plan-step-card${item.urgence ? ' plan-step-card--danger' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--sp-3)',
              flexWrap: 'wrap',
            }}
          >
            <span
              aria-hidden="true"
              style={{ flex: 'none', width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                background: 'var(--c-primary)', color: 'var(--c-ink)', fontWeight: 700,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {index + 1}
            </span>
            <div style={{ flex: '1 1 200px', minWidth: 0 }}>
              <strong>{item.vergerNom || 'Verger inconnu'}</strong>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>
                {item.agriculteurNom} · {formatKg(item.quantiteEstimeeKg)} · {item.distanceKm.toLocaleString('fr-FR')} km de la coopérative
              </div>
            </div>
            <div className="row" style={{ gap: 'var(--sp-2)' }}>
              {item.urgence && <Badge variant="danger">Urgente</Badge>}
              {item.maturite && <Badge code={item.maturite} />}
            </div>
            <div className="row" style={{ gap: 'var(--sp-1)' }}>
              <Button
                variant="ghost"
                onClick={() => onMove(index, -1)}
                disabled={index === 0}
                aria-label={`Monter ${item.vergerNom} (position ${index + 1})`}
                style={{ minWidth: '44px', minHeight: '44px' }}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                onClick={() => onMove(index, 1)}
                disabled={index === items.length - 1}
                aria-label={`Descendre ${item.vergerNom} (position ${index + 1})`}
                style={{ minWidth: '44px', minHeight: '44px' }}
              >
                ↓
              </Button>
            </div>
          </li>
        ))}
      </ol>

      <p style={{ fontWeight: 700 }}>Volume estimé total : {formatKg(volumeKg)}</p>
    </div>
  );
}
