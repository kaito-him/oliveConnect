import React, { useEffect, useRef } from 'react';

import '../../../styles/planning.css';
import { MOTIFS } from '../../../models/Recolte.js';
import { formatDate, formatKg } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Spinner from '../ui/Spinner.jsx';

const motifLabel = (value) => MOTIFS.find((m) => m.value === value)?.label || value;

const checkStyle = { width: '22px', height: '22px', accentColor: 'var(--c-primary)', cursor: 'pointer' };
const cellLabel = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: '44px', minHeight: '44px' };

/**
 * Step 1 — validated demandes (urgent first) with checkboxes and a select-all.
 * @param {import('../../../models/Recolte.js').Recolte[]} recoltes
 * @param {boolean} loading
 * @param {string[]} selectedIds
 * @param {number} volumeKg  total estimated volume of the selection
 * @param {(id: string) => void} onToggle
 * @param {() => void} onToggleAll
 */
export default function StepDemandes({ recoltes, loading, selectedIds, volumeKg, onToggle, onToggleAll }) {
  const allRef = useRef(null);
  const all = recoltes.length > 0 && selectedIds.length === recoltes.length;
  const some = selectedIds.length > 0 && !all;

  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = some;
  }, [some]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }
  if (recoltes.length === 0) {
    return <EmptyState message="Aucune demande validée à planifier pour le moment." />;
  }

  return (
    <div className="stack">
      <div className="table-wrapper plan-wrap">
        <table className="table plan-cards">
          <thead>
            <tr>
              <th scope="col" style={{ width: '56px' }}>
                <label style={cellLabel}>
                  <input
                    ref={allRef}
                    type="checkbox"
                    style={checkStyle}
                    checked={all}
                    onChange={onToggleAll}
                    aria-label="Tout sélectionner"
                  />
                </label>
              </th>
              {['Agriculteur', 'Verger', 'Type', 'Date / motif', 'Quantité estimée'].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recoltes.map((r) => (
              <tr key={r.id} className={`plan-card ${r.urgente ? 'plan-card--danger' : 'plan-card--primary'}`}>
                <td className="plan-check">
                  <label style={cellLabel}>
                    <input
                      type="checkbox"
                      style={checkStyle}
                      checked={selectedIds.includes(r.id)}
                      onChange={() => onToggle(r.id)}
                      aria-label={`Sélectionner la demande de ${r.agriculteurNom} — ${r.vergerNom}`}
                    />
                  </label>
                </td>
                <td data-label="Agriculteur">{r.agriculteurNom}</td>
                <td data-label="Verger">{r.vergerNom}</td>
                <td data-label="Type">{r.urgente ? <Badge variant="danger">Urgente</Badge> : <Badge code={r.type} />}</td>
                <td data-label="Date / motif">{r.urgente ? motifLabel(r.motif) : formatDate(r.dateSouhaitee)}</td>
                <td className="plan-kg" data-label="Quantité estimée">{formatKg(r.quantiteEstimeeKg)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {selectedIds.length} demande{selectedIds.length > 1 ? 's' : ''} sélectionnée{selectedIds.length > 1 ? 's' : ''} —
        volume estimé total : {formatKg(volumeKg)}
      </p>
    </div>
  );
}
