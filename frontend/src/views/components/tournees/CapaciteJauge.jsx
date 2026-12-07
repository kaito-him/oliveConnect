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

  return (
    <div className="stack stack-sm">
      <div
        role="img"
        aria-label={`Capacité du pressoir : ${formatKg(restantKg)} restants pour un volume de ${formatKg(volumeKg)}`}
        style={{ display: 'flex', height: '16px', borderRadius: 'var(--radius-full)', overflow: 'hidden',
          background: 'var(--c-border)', border: '1px solid var(--c-primary)' }}
      >
        <span style={{ width: pct(pris), background: 'var(--c-secondary)' }} />
        <span style={{ width: pct(Math.min(volumeKg, restantKg)), background: 'var(--c-primary)' }} />
        {depasse && <span style={{ width: pct(Math.min(volumeKg - Math.max(0, restantKg), total)), background: 'var(--c-danger)' }} />}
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
