import React from 'react';

import { formatKg } from '../../../utils/format.js';

/**
 * Gauge of a pressoir's capacity for the chosen day: already taken, volume to deliver, room left.
 * Turns danger-coloured (and says so in text) when the volume exceeds what is left.
 * @param {number} capaciteKg  capacity of the day
 * @param {number} restantKg   capacity left (before this tournée)
 * @param {number} volumeKg    volume of this tournée
 */
export default function CapaciteJauge({ capaciteKg, restantKg, volumeKg }) {
  const total = Math.max(1, capaciteKg);
  const pris = Math.max(0, capaciteKg - restantKg);
  const depasse = volumeKg > restantKg;
  const pct = (kg) => `${Math.min(100, Math.max(0, (kg / total) * 100))}%`;
  const apres = restantKg - volumeKg;
  // Display only: projected occupation of the day once this tournée is added.
  const occupation = ((pris + volumeKg) / total) * 100;
  const fill = occupation > 100 ? 'var(--c-danger)' : occupation >= 80 ? 'var(--c-accent)' : 'var(--grad-olive)';

  return (
    <div className="stack stack-sm">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
        <div
          role="img"
          aria-label={`Capacité du pressoir : ${formatKg(restantKg)} restants pour un volume de ${formatKg(volumeKg)}`}
          style={{ flex: 1, display: 'flex', height: '20px', borderRadius: 'var(--radius-full)', overflow: 'hidden',
            background: 'var(--c-primary-soft)', border: '1px solid var(--c-border-strong)' }}
        >
          <span style={{ width: pct(pris), background: fill, opacity: 0.55 }} />
          <span style={{ width: pct(Math.min(volumeKg, restantKg)), background: fill }} />
          {depasse && <span style={{ width: pct(Math.min(volumeKg - Math.max(0, restantKg), total)), background: 'var(--c-danger)' }} />}
        </div>
        <span aria-hidden="true" style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.5rem',
          lineHeight: 1, color: depasse ? 'var(--c-danger)' : 'var(--c-ink)', minWidth: '4.5ch', textAlign: 'right' }}>
          {Math.round(occupation)} %
        </span>
      </div>
      <p style={{ fontSize: 'var(--font-size-sm)', color: depasse ? 'var(--c-danger)' : 'inherit', fontWeight: depasse ? 700 : 400 }}>
        Capacité du jour : {formatKg(capaciteKg)} · Restant : {formatKg(Math.max(0, restantKg))} · Volume de la tournée :{' '}
        {formatKg(volumeKg)}
        {depasse
          ? ` — capacité dépassée de ${formatKg(volumeKg - Math.max(0, restantKg))}`
          : ` — il restera ${formatKg(apres)}`}
      </p>
    </div>
  );
}
