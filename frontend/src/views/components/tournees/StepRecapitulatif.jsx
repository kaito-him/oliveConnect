import React from 'react';

import { creneauLabel } from '../../../models/Tournee.js';
import { formatDate, formatKg } from '../../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Badge from '../ui/Badge.jsx';

const TITLES = {
  RESSOURCES_INSUFFISANTES: 'Ressources insuffisantes',
  CONFLIT_CALENDRIER: 'Conflit de calendrier',
  VOLUME_INCOMPATIBLE: 'Volume incompatible avec les bennes',
  PRESSOIR_SATURE: 'Pressoir saturé',
};

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
      <dt style={{ color: 'var(--c-muted)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

/**
 * Error of the creation with its suggestions as clickable chips.
 * @param {{code: string, message: string, suggestions: ReturnType<import('../../../models/Tournee.js').parseSuggestions>}} error
 * @param {(date: string) => void} onDate        re-runs step 3 with this date
 * @param {(pressoirId: string) => void} onPressoir  re-runs step 3 with this pressoir
 * @param {() => void} onResources               back to step 3 unchanged
 */
function ErreurCreation({ error, onDate, onPressoir, onResources }) {
  const { dates, pressoirs, aucuneDate, lines } = error.suggestions;
  const hasChips = dates.length > 0 || pressoirs.length > 0;
  return (
    <Alert variant="danger" title={TITLES[error.code] || 'La tournée n’a pas pu être créée'}>
      <div className="stack stack-sm">
        <p>{error.message}</p>
        {lines.length > 0 && (
          <ul style={{ paddingLeft: 'var(--sp-5)' }}>
            {lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
        {(hasChips || aucuneDate || error.code === 'VOLUME_INCOMPATIBLE') && (
          <div>
            <strong>Suggestions</strong>
            <ul className="row" style={{ listStyle: 'none', padding: 0, marginTop: 'var(--sp-2)' }}>
              {dates.map((d) => (
                <li key={d}>
                  <button type="button" className="chip" onClick={() => onDate(d)}>
                    Essayer le {d}
                  </button>
                </li>
              ))}
              {pressoirs.map((p) => (
                <li key={p.id}>
                  <button type="button" className="chip" onClick={() => onPressoir(p.id)}>
                    Utiliser {p.nom}
                    {p.restantKg ? ` (${p.restantKg})` : ''}
                  </button>
                </li>
              ))}
              {error.code === 'VOLUME_INCOMPATIBLE' && (
                <li>
                  <button type="button" className="chip" onClick={onResources}>
                    Modifier les bennes
                  </button>
                </li>
              )}
            </ul>
            {aucuneDate && <p style={{ marginTop: 'var(--sp-2)' }}>Aucune date proche n’est disponible.</p>}
          </div>
        )}
      </div>
      <style>{`
        .chip { min-height: 44px; padding: 0 var(--sp-4); border-radius: var(--radius-full); cursor: pointer;
          background: var(--c-accent); color: var(--c-ink); border: 1px solid var(--c-primary); font: inherit; font-weight: 600; }
        .chip:hover { background: var(--c-secondary); }
        .chip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
      `}</style>
    </Alert>
  );
}

/**
 * Step 4 — everything read-only before the creation.
 * @param {object[]} items  stops in order
 * @param {object} dispo    availabilities (to resolve names)
 * @param {object} choix    chosen resources
 */
export default function StepRecapitulatif({
  items,
  date,
  creneau,
  dispo,
  choix,
  volumeKg,
  capaciteBennesKg,
  pressoirChoisi,
  error,
  onDate,
  onPressoir,
  onResources,
}) {
  const nameOf = (list, ids, label) => ids.map((id) => label(list.find((x) => x.id === id) || { id })).join(', ') || '—';
  const chef = dispo?.chefs.find((c) => c.id === choix.chefId);

  return (
    <div className="stack">
      {error && <ErreurCreation error={error} onDate={onDate} onPressoir={onPressoir} onResources={onResources} />}

      <section className="card plan-panel stack stack-sm" aria-labelledby="recap-general">
        <h2 id="recap-general" style={{ fontSize: 'var(--font-size-lg)' }}>
          Tournée
        </h2>
        <dl className="stack stack-sm">
          <Row label="Date">{formatDate(date)}</Row>
          <Row label="Créneau">{creneauLabel(creneau)}</Row>
          <Row label="Chef d’équipe">{chef?.nom || '—'}</Row>
          <Row label="Ouvriers">{nameOf(dispo?.ouvriers || [], choix.ouvrierIds, (o) => o.nom || o.id)}</Row>
          <Row label="Tracteurs">{nameOf(dispo?.tracteurs || [], choix.tracteurIds, (t) => t.immatriculation || t.id)}</Row>
          <Row label="Bennes">
            {nameOf(dispo?.bennes || [], choix.benneIds, (b) => (b.code ? `${b.code} (${formatKg(b.capaciteKg)})` : b.id))}
          </Row>
          <Row label="Pressoir">{pressoirChoisi?.nom || '—'}</Row>
          <Row label="Volume estimé">{formatKg(volumeKg)}</Row>
          <Row label="Capacité des bennes">{formatKg(capaciteBennesKg)}</Row>
          {pressoirChoisi && <Row label="Capacité restante du pressoir">{formatKg(Math.max(0, pressoirChoisi.capaciteRestanteKg))}</Row>}
        </dl>
      </section>

      <section className="card plan-panel stack stack-sm" aria-labelledby="recap-ordre">
        <h2 id="recap-ordre" style={{ fontSize: 'var(--font-size-lg)' }}>
          Ordre de passage ({items.length} verger{items.length > 1 ? 's' : ''})
        </h2>
        <ol style={{ paddingLeft: 'var(--sp-5)' }}>
          {items.map((i) => (
            <li key={i.recolteId} style={{ padding: 'var(--sp-1) 0' }}>
              <strong>{i.vergerNom}</strong> — {i.agriculteurNom} — {formatKg(i.quantiteEstimeeKg)}{' '}
              {i.urgence && <Badge variant="danger">Urgente</Badge>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
