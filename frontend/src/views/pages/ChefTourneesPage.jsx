import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

import { tourneeService } from '../../services/tourneeService.js';
import { STATUTS_TOURNEE, creneauLabel } from '../../models/Tournee.js';
import { formatDate, formatKg } from '../../utils/format.js';
import Alert from '../components/ui/Alert.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

/** Progress bar (accessible: colour + text). */
function Avancement({ pct }) {
  const value = Math.max(0, Math.min(100, Number(pct) || 0));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', minWidth: '120px' }}>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Avancement"
        style={{
          flex: 1,
          height: '10px',
          borderRadius: 'var(--radius-full)',
          background: 'var(--c-primary-soft)',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${value}%`, height: '100%', background: 'var(--c-primary)' }} />
      </div>
      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{value}&nbsp;%</span>
    </div>
  );
}

export default function ChefTourneesPage() {
  const [tournees, setTournees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatut, setFilterStatut] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await tourneeService.getMesTournees();
      setTournees(list);
    } catch (err) {
      setError(err?.message || 'Erreur lors du chargement des tournées.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const displayed = filterStatut
    ? tournees.filter((t) => t.statut === filterStatut)
    : tournees;

  return (
    <div className="stack">
      <PageHeader
        title="Mes tournées"
        subtitle="Tournées de collecte qui vous sont affectées."
      />

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ minWidth: '200px' }}>
          <label htmlFor="chef-statut">Statut</label>
          <select
            id="chef-statut"
            className="select"
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {STATUTS_TOURNEE.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
          <Spinner size="lg" />
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState message="Aucune tournée ne correspond à ces filtres." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Créneau</th>
                <th>Statut</th>
                <th>Vergers</th>
                <th>Volume estimé</th>
                <th>Qté récoltée</th>
                <th>Avancement</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((t) => (
                <tr key={t.id}>
                  <td>{formatDate(t.date)}</td>
                  <td>{creneauLabel(t.creneau)}</td>
                  <td>
                    <Badge code={t.statut} />
                  </td>
                  <td>{t.nbVergers}</td>
                  <td>{formatKg(t.volumeEstimeKg)}</td>
                  <td>{formatKg(t.quantiteRecolteeKg)}</td>
                  <td>
                    <Avancement pct={t.avancementPct} />
                  </td>
                  <td>
                    {(t.statut === 'PLANIFIEE' || t.statut === 'EN_COURS') && (
                      <Link
                        to={`/chef/tournees/${t.id}/progress`}
                        className="btn btn-sm btn-primary"
                        style={{ minHeight: '36px', whiteSpace: 'nowrap' }}
                      >
                        Mettre à jour
                      </Link>
                    )}
                    {(t.statut === 'TERMINEE' || t.statut === 'CLOTUREE') && (
                      <Link
                        to={`/chef/tournees/${t.id}/progress`}
                        className="btn btn-sm btn-ghost"
                        style={{ minHeight: '36px', whiteSpace: 'nowrap' }}
                      >
                        Voir détails
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
