import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAlertCircle, FiEye } from 'react-icons/fi';

import { alerteService } from '../../services/alerteService.js';
import { formatDateTime } from '../../utils/format.js';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const OPEN_STATUTS = new Set(['NOUVELLE', 'EN_COURS_DE_TRAITEMENT']);

const STATUT_EDGE = {
  NOUVELLE:               'var(--c-accent-deep)',
  EN_COURS_DE_TRAITEMENT: 'var(--c-primary)',
  TRAITEE:                'var(--c-secondary)',
  REJETEE:                'var(--c-danger)',
};

function AlertesTable({ rows, loading, emptyText }) {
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
            {['Verger', "Type d'alerte", 'Description', 'Signalée le', 'Statut', ''].map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr
              key={a.id}
              style={{ '--row-edge': STATUT_EDGE[a.statut] || 'var(--c-border-strong)' }}
            >
              <td>{a.vergerNom}</td>
              <td><Badge code={a.typeCode} /></td>
              <td style={{ maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {a.description}
              </td>
              <td>{formatDateTime(a.dateSignalement)}</td>
              <td><Badge code={a.statut} /></td>
              <td>
                <Link
                  to={`/suivi/alertes/${encodeURIComponent(a.id)}`}
                  className="btn btn-ghost btn-sm"
                  style={{ minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-1)' }}
                  aria-label={`Suivre l'alerte sur ${a.vergerNom}`}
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

export default function MesAlertesPage() {
  const [all, setAll]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    alerteService.list()
      .then(setAll)
      .catch((e) => setError(e?.message || 'Impossible de charger les alertes.'))
      .finally(() => setLoading(false));
  }, []);

  const open   = all.filter((a) => OPEN_STATUTS.has(a.statut));
  const closed = all.filter((a) => !OPEN_STATUTS.has(a.statut));

  const tabs = [
    {
      id: 'en-cours',
      label: `En cours (${open.length})`,
      content: (
        <AlertesTable
          rows={open}
          loading={loading}
          emptyText="Aucune alerte en cours. Signalez-en une depuis le menu."
        />
      ),
    },
    {
      id: 'historique',
      label: `Historique (${closed.length})`,
      content: (
        <AlertesTable
          rows={closed}
          loading={loading}
          emptyText="Aucune alerte clôturée pour le moment."
        />
      ),
    },
  ];

  return (
    <div className="stack">
      <PageHeader
        title="Mes alertes"
        subtitle="Consultez l'état de vos alertes signalées."
        actions={
          <Link to="/alertes/signaler" className="btn btn-accent">
            Signaler une alerte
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
