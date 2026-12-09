import React from 'react';

import { CRENEAUX } from '../../../models/Tournee.js';
import { localTodayIso } from '../../../models/Recolte.js';
import { formatKg } from '../../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import FormField from '../ui/FormField.jsx';
import Spinner from '../ui/Spinner.jsx';
import CapaciteJauge from './CapaciteJauge.jsx';

const checkStyle = { width: '22px', height: '22px', accentColor: 'var(--c-primary)', cursor: 'pointer', flex: 'none' };

/** Multi-select checklist (module-level: defining it inside the step would remount it on every render). */
function Checklist({ legend, items, selected, onToggle, emptyText, label }) {
  return (
    <fieldset className="card plan-panel" style={{ margin: 0 }}>
      <legend style={{ fontWeight: 700, padding: '0 var(--sp-2)' }}>
        {legend} ({selected.length} sélectionné{selected.length > 1 ? 's' : ''})
      </legend>
      {items.length === 0 ? (
        <p style={{ color: 'var(--c-danger)' }}>{emptyText}</p>
      ) : (
        items.map((item) => (
          <label
            key={item.id}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)', minHeight: '44px', cursor: 'pointer' }}
          >
            <input type="checkbox" style={checkStyle} checked={selected.includes(item.id)} onChange={() => onToggle(item.id)} />
            <span>{label(item)}</span>
          </label>
        ))
      )}
    </fieldset>
  );
}

/**
 * Step 3 — date, slot, then the free resources of that slot.
 * @param {object} props see usePlanificationController
 */
export default function StepRessources({
  date,
  creneau,
  dateValid,
  dispo,
  loading,
  choix,
  avertissements,
  volumeKg,
  capaciteBennesKg,
  pressoirChoisi,
  onDate,
  onCreneau,
  onToggle,
  onChef,
  onPressoir,
}) {
  const depasseBennes = volumeKg > capaciteBennesKg;

  return (
    <div className="stack">
      {avertissements.length > 0 && date && (
        <Alert variant="warning" title="Avertissements">
          <ul style={{ paddingLeft: 'var(--sp-5)' }}>
            {avertissements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="grid-2">
        <FormField
          label="Date de la tournée"
          required
          error={date && !dateValid ? 'La date ne peut pas être dans le passé.' : undefined}
        >
          <input
            type="date"
            className="input"
            value={date}
            min={localTodayIso()}
            onChange={(e) => onDate(e.target.value)}
          />
        </FormField>

        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, marginBottom: 'var(--sp-1)' }}>Créneau</legend>
          <div className="row" role="radiogroup" aria-label="Créneau">
            {CRENEAUX.map((c) => (
              <label
                key={c.value}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', minHeight: '44px',
                  padding: '0 var(--sp-3)', border: `${creneau === c.value ? 2 : 1}px solid var(--c-primary)`,
                  borderRadius: 'var(--radius)', background: creneau === c.value ? 'var(--c-accent)' : 'var(--c-surface)',
                  cursor: 'pointer', fontWeight: creneau === c.value ? 700 : 400 }}
              >
                <input
                  type="radio"
                  name="creneau"
                  value={c.value}
                  checked={creneau === c.value}
                  onChange={() => onCreneau(c.value)}
                  style={{ accentColor: 'var(--c-primary)' }}
                />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {!dateValid && <Alert variant="info">Choisissez une date pour afficher les ressources disponibles.</Alert>}

      {dateValid && !dispo && loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-8)' }}>
          <Spinner size="lg" />
        </div>
      )}

      {dateValid && dispo && (
        <div className="stack" aria-busy={loading}>
          {loading && (
            <p aria-live="polite" style={{ color: 'var(--c-muted)' }}>
              Mise à jour des disponibilités…
            </p>
          )}

          <div className="grid-2">
            <Checklist
              legend="Ouvriers"
              items={dispo.ouvriers}
              selected={choix.ouvrierIds}
              onToggle={(id) => onToggle('ouvrierIds', id)}
              emptyText="Aucun ouvrier disponible à cette date."
              label={(o) => o.nom}
            />
            <Checklist
              legend="Tracteurs"
              items={dispo.tracteurs}
              selected={choix.tracteurIds}
              onToggle={(id) => onToggle('tracteurIds', id)}
              emptyText="Aucun tracteur disponible à cette date."
              label={(t) => t.immatriculation}
            />
            <Checklist
              legend="Bennes"
              items={dispo.bennes}
              selected={choix.benneIds}
              onToggle={(id) => onToggle('benneIds', id)}
              emptyText="Aucune benne disponible à cette date."
              label={(b) => `${b.code} — ${formatKg(b.capaciteKg)}`}
            />
            <div className="stack">
              <FormField label="Chef d'équipe" required>
                <select className="select" value={choix.chefId} onChange={(e) => onChef(e.target.value)}>
                  <option value="">— Choisir —</option>
                  {dispo.chefs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </select>
              </FormField>
              {dispo.chefs.length === 0 && (
                <p style={{ color: 'var(--c-danger)' }}>Aucun chef d'équipe disponible à cette date.</p>
              )}

              <FormField label="Pressoir" required>
                <select className="select" value={choix.pressoirId} onChange={(e) => onPressoir(e.target.value)}>
                  <option value="">— Choisir —</option>
                  {dispo.pressoirs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} — reste {formatKg(Math.max(0, p.capaciteRestanteKg))}
                    </option>
                  ))}
                </select>
              </FormField>
              {pressoirChoisi && (
                <CapaciteJauge
                  capaciteKg={pressoirChoisi.capaciteKg}
                  restantKg={pressoirChoisi.capaciteRestanteKg}
                  volumeKg={volumeKg}
                />
              )}
            </div>
          </div>

          <p
            aria-live="polite"
            className="card plan-panel"
            style={{
              margin: 0,
              fontWeight: 700,
              color: depasseBennes ? 'var(--c-danger)' : 'inherit',
              borderColor: depasseBennes ? 'var(--c-danger)' : undefined,
            }}
          >
            Volume estimé {formatKg(volumeKg)} / capacité bennes {formatKg(capaciteBennesKg)}
            {depasseBennes && ' — capacité des bennes dépassée : ajoutez une benne'}
          </p>
        </div>
      )}
    </div>
  );
}
