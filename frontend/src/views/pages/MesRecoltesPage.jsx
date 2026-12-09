import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye } from 'react-icons/fi';

import { recolteService } from '../../services/recolteService.js';
import { MOTIFS } from '../../models/Recolte.js';
import { formatDate, formatDateTime, formatKg } from '../../utils/format.js';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const motifLabel = (value) => MOTIFS.find((m) => m.value === value)?.label || value;

/** Statuts considered "in progress" (not yet closed). */
const OPEN_STATUTS = new Set(['DECLAREE', 'COMPLEMENT_DEMANDE', 'VALIDEE', 'EN_COURS']);

// Left edge colour of each row by statut
const STATUT_EDGE = {
  DECLAREE: 'var(--c-accent-deep)',
  COMPLEMENT_DEMANDE: 'var(--c-accent-deep)',
  VALIDEE: 'var(--c-primary)',
  PLANIFIEE: 'var(--c-primary)',
  EN_COURS: 'var(--c-primary)',
  RECOLTEE: 'var(--c-secondary)',
  REFUSEE: 'var(--c-danger)',
  ANNULEE: 'var(--c-border-strong)',
};

function RecoltesTable({ rows, loading, emptyText }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }
  if (rows.length === 0) return <EmptyState message={emptyText} />;

  return (
    <div className="table-wrapper table-wrapper-cards">
      <table className="table table-notebook">
        <thead>
          <tr>
            {['Verger', 'Variété', 'Type', 'Date / motif', 'Quantité', 'Déclarée le', 'Statut', ''].map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              style={{
                '--row-edge': STATUT_EDGE[r.statut] || 'var(--c-border-strong)',
                ...(r.urgente && { background: 'var(--c-accent)' }),
              }}
            >
              <td>{r.vergerNom}</td>
              <td>{r.varieteNom || '—'}</td>
              <td>{r.urgente ? <Badge variant="danger">Urgente</Badge> : <Badge code={r.type} />}</td>
              <td>{r.urgente ? motifLabel(r.motif) : formatDate(r.dateSouhaitee)}</td>
              <td>{formatKg(r.quantiteEstimeeKg)}</td>
              <td>{formatDateTime(r.dateDeclaration)}</td>
              <td><Badge code={r.statut} /></td>
              <td>
                <Link
                  to={`/suivi/recoltes/${encodeURIComponent(r.id)}`}
                  className="btn btn-ghost btn-sm"
                  style={{ minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-1)' }}
                  aria-label={`Suivre la récolte sur ${r.vergerNom}`}
                >
                  <FiEye /> Suivre
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MesRecoltesPage() {
  const [all, setAll]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    recolteService.list()
      .then(setAll)
      .catch((e) => setError(e?.message || 'Impossible de charger les récoltes.'))
      .finally(() => setLoading(false));
  }, []);

  const open    = all.filter((r) => OPEN_STATUTS.has(r.statut));
  const closed  = all.filter((r) => !OPEN_STATUTS.has(r.statut));

  const tabs = [
    {
      id: 'en-cours',
      label: `En cours (${open.length})`,
      content: (
        <RecoltesTable
          rows={open}
          loading={loading}
          emptyText="Aucune récolte en cours. Déclarez-en une depuis le menu."
        />
      ),
    },
    {
      id: 'historique',
      label: `Historique (${closed.length})`,
      content: (
        <RecoltesTable
          rows={closed}
          loading={loading}
          emptyText="Aucune récolte terminée pour le moment."
        />
      ),
    },
  ];

  return (
    <div className="stack">
      <PageHeader
        title="Mes récoltes"
        subtitle="Suivez l'état de vos demandes de récolte."
        actions={
          <Link to="/recoltes/declarer" className="btn btn-accent">
            Déclarer une récolte
          </Link>
        }
      />

      {error && (
        <p style={{ color: 'var(--c-danger)', fontWeight: 600 }}>{error}</p>
      )}

      <Tabs tabs={tabs} />
    </div>
  );
}
