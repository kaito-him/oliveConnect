import React, { useCallback, useState } from 'react';

import '../../styles/planning.css';

import { useDemandesController } from '../../controllers/useDemandesController.js';
import { MOTIFS } from '../../models/Recolte.js';
import { formatDate, formatDateTime, formatKg } from '../../utils/format.js';
import DecisionModal from '../components/recoltes/DecisionModal.jsx';
import DemandeDetailDrawer from '../components/recoltes/DemandeDetailDrawer.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const motifLabel = (value) => MOTIFS.find((m) => m.value === value)?.label || value;

// Module-level component: defining it inside the page would remount it on every render.
function DemandesTable({ rows, loading, emptyText, onSelect }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }
  if (rows.length === 0) return <EmptyState message={emptyText} />;

  return (
    <div className="table-wrapper plan-wrap">
      <table className="table plan-cards">
        <thead>
          <tr>
            {['Agriculteur', 'Verger', 'Variété', 'Type', 'Date / motif', 'Quantité', 'Déclarée le'].map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className={`plan-card ${r.urgente ? 'plan-card--danger' : 'plan-card--primary'}`}
              data-clickable="true"
              tabIndex={0}
              aria-label={`Ouvrir la demande de ${r.agriculteurNom}${r.urgente ? ' (urgente)' : ''}`}
              onClick={() => onSelect(r)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(r);
                }
              }}
            >
              <td data-label="Agriculteur">{r.agriculteurNom}</td>
              <td data-label="Verger">{r.vergerNom}</td>
              <td data-label="Variété">{r.varieteNom || '—'}</td>
              <td data-label="Type">
                {r.urgente ? <Badge variant="danger">Urgente</Badge> : <Badge code={r.type} />}
              </td>
              <td data-label="Date / motif">{r.urgente ? motifLabel(r.motif) : formatDate(r.dateSouhaitee)}</td>
              <td className="plan-kg" data-label="Quantité">{formatKg(r.quantiteEstimeeKg)}</td>
              <td data-label="Déclarée le">{formatDateTime(r.dateDeclaration)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ValiderDemandesPage() {
  const ctrl = useDemandesController();
  const [decision, setDecision] = useState(null); // 'refuser' | 'complement' | null

  const closeDecision = useCallback(() => setDecision(null), []);

  async function submitDecision(text) {
    const target = ctrl.selected;
    const ok = decision === 'refuser' ? await ctrl.refuser(target, text) : await ctrl.demanderComplement(target, text);
    if (ok) setDecision(null);
  }

  const tabs = [
    {
      id: 'declarees',
      label: `Nouvelles demandes (${ctrl.declarees.length})`,
      content: (
        <DemandesTable
          rows={ctrl.declarees}
          loading={ctrl.loading}
          emptyText="Aucune nouvelle demande de récolte à traiter."
          onSelect={ctrl.select}
        />
      ),
    },
    {
      id: 'complements',
      label: `Complément demandé (${ctrl.complements.length})`,
      content: (
        <DemandesTable
          rows={ctrl.complements}
          loading={ctrl.loading}
          emptyText="Aucune demande en attente de complément."
          onSelect={ctrl.select}
        />
      ),
    },
  ];

  return (
    <div className="stack">
      <PageHeader
        title="Demandes de récolte"
        subtitle="Les demandes urgentes apparaissent en premier, puis les plus anciennes."
      />

      <div className="field" style={{ maxWidth: '240px' }}>
        <label htmlFor="demandes-type">Type</label>
        <select
          id="demandes-type"
          className="select"
          value={ctrl.typeFilter}
          onChange={(e) => ctrl.setTypeFilter(e.target.value)}
        >
          <option value="">Tous les types</option>
          <option value="URGENTE">Urgente</option>
          <option value="PLANIFIEE">Planifiée</option>
        </select>
      </div>

      <Tabs tabs={tabs} />

      {ctrl.selected && (
        <DemandeDetailDrawer
          demande={ctrl.selected}
          verger={ctrl.selectedVerger}
          vergerLoading={ctrl.vergerLoading}
          busy={ctrl.busy}
          error={ctrl.actionError}
          escapeEnabled={!decision}
          onClose={ctrl.close}
          onAccept={() => ctrl.accepter(ctrl.selected)}
          onRefuse={() => setDecision('refuser')}
          onComplement={() => setDecision('complement')}
        />
      )}

      {ctrl.selected && decision && (
        <DecisionModal
          title={decision === 'refuser' ? 'Refuser la demande' : 'Demander un complément'}
          fieldLabel={decision === 'refuser' ? 'Motif du refus' : "Information demandée à l'agriculteur"}
          confirmLabel={decision === 'refuser' ? 'Refuser la demande' : 'Envoyer la demande'}
          confirmVariant={decision === 'refuser' ? 'danger' : 'primary'}
          busy={ctrl.busy}
          onSubmit={submitDecision}
          onClose={closeDecision}
        />
      )}
    </div>
  );
}
