import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiTrash2, FiX } from 'react-icons/fi';

import '../../styles/planning.css';

import { useAuth } from '../../controllers/AuthController.jsx';
import { useTourneesController } from '../../controllers/useTourneesController.js';
import { CRENEAUX, STATUTS_TOURNEE, creneauLabel } from '../../models/Tournee.js';
import { formatDate, formatKg } from '../../utils/format.js';
import Alert from '../components/ui/Alert.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

/** Progress bar of a tournée (text value next to it: colour is never the only cue). */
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
        style={{ flex: 1, height: '10px', borderRadius: 'var(--radius-full)', background: 'var(--c-primary-soft)', overflow: 'hidden' }}
      >
        <div style={{ width: `${value}%`, height: '100%', background: 'var(--c-primary)' }} />
      </div>
      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{value} %</span>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
      <dt style={{ color: 'var(--c-muted)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

const names = (refs) => (refs.length ? refs.map((r) => r.libelle).join(', ') : '—');

function TourneeDrawer({ tournee, canCancel, escapeEnabled, onClose, onCancel, onDelete }) {
  useEffect(() => {
    if (!escapeEnabled) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [escapeEnabled, onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, background: 'rgb(31 42 24 / 0.4)', zIndex: 90 }}
      />
      <aside
        role="dialog"
        aria-label={`Tournée du ${formatDate(tournee.date)}`}
        className="plan-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(520px, 100%)',
          background: 'var(--c-surface)',
          borderLeft: '1px solid var(--c-border)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 91,
          overflowY: 'auto',
        }}
      >
        <div className="stack">
          <div className="plan-drawer-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--sp-2)' }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Tournée du {formatDate(tournee.date)}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              style={{ background: 'none', border: 'none', fontSize: 'var(--font-size-xl)', cursor: 'pointer',
                color: 'var(--c-ink)', minWidth: '44px', minHeight: '44px' }}
            >
              <FiX />
            </button>
          </div>

          <dl className="stack stack-sm">
            <Row label="Statut">
              <Badge code={tournee.statut} />
            </Row>
            <Row label="Créneau">{creneauLabel(tournee.creneau)}</Row>
            <Row label="Chef d’équipe">{tournee.chefEquipeNom || '—'}</Row>
            <Row label="Pressoir">{tournee.pressoirNom || '—'}</Row>
            <Row label="Ouvriers">{names(tournee.ouvriers)}</Row>
            <Row label="Tracteurs">{names(tournee.tracteurs)}</Row>
            <Row label="Bennes">{names(tournee.bennes)}</Row>
            <Row label="Volume estimé">{formatKg(tournee.volumeEstimeKg)}</Row>
            <Row label="Quantité récoltée">{formatKg(tournee.quantiteRecolteeKg)}</Row>
            <Row label="Avancement">
              <Avancement pct={tournee.avancementPct} />
            </Row>
          </dl>

          <div>
            <strong>Ordre de passage</strong>
            <ol style={{ paddingLeft: 'var(--sp-5)', marginTop: 'var(--sp-2)' }}>
              {tournee.etapes.map((e) => (
                <li key={e.recolteId} style={{ padding: 'var(--sp-1) 0' }}>
                  <strong>{e.vergerNom || 'Verger'}</strong> — {e.agriculteurNom} — {formatKg(e.quantiteEstimeeKg)}{' '}
                  <Badge code={e.statut} />
                </li>
              ))}
            </ol>
          </div>

          {tournee.remarque && (
            <div>
              <strong>Remarque</strong>
              <p style={{ whiteSpace: 'pre-wrap' }}>{tournee.remarque}</p>
            </div>
          )}

          {canCancel && tournee.annulable && (
            <div className="plan-drawer-foot">
              <Button variant="danger" onClick={() => onCancel(tournee)} style={{ minHeight: '44px', width: '100%' }}>
                Annuler la tournée
              </Button>
            </div>
          )}

          {canCancel && tournee.statut === 'ANNULEE' && (
            <div className="plan-drawer-foot">
              <Button
                variant="danger"
                onClick={() => onDelete(tournee)}
                style={{ minHeight: '44px', width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--sp-2)' }}
              >
                <FiTrash2 /> Supprimer définitivement
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default function TourneesPage() {
  const ctrl = useTourneesController();
  const { user } = useAuth();
  const isCollecte = user?.role === 'RESPONSABLE_COLLECTE';

  return (
    <div className="stack">
      <PageHeader
        title="Tournées de collecte"
        subtitle="Tournées planifiées, en cours et terminées."
        actions={
          isCollecte && (
            <Link to="/collecte/tournees/planifier" className="btn btn-primary" style={{ minHeight: '44px' }}>
              Planifier une tournée
            </Link>
          )
        }
      />

      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ minWidth: '200px' }}>
          <label htmlFor="tournees-statut">Statut</label>
          <select
            id="tournees-statut"
            className="select"
            value={ctrl.filters.statut}
            onChange={(e) => ctrl.setFilter('statut', e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {STATUTS_TOURNEE.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field" style={{ minWidth: '200px' }}>
          <label htmlFor="tournees-date">Date</label>
          <input
            id="tournees-date"
            type="date"
            className="input"
            value={ctrl.filters.date}
            onChange={(e) => ctrl.setFilter('date', e.target.value)}
          />
        </div>
        <Button variant="ghost" onClick={ctrl.resetFilters} style={{ minHeight: '44px' }}>
          Réinitialiser
        </Button>
      </div>

      {ctrl.loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
          <Spinner size="lg" />
        </div>
      ) : ctrl.tournees.length === 0 ? (
        <EmptyState message="Aucune tournée ne correspond à ces filtres." />
      ) : (
        <div className="table-wrapper plan-wrap">
          <table className="table plan-cards">
            <thead>
              <tr>
                {['Date', 'Créneau', 'Chef d’équipe', 'Vergers', 'Volume estimé', 'Statut', 'Avancement'].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ctrl.tournees.map((t) => (
                <tr
                  key={t.id}
                  className={`plan-card ${t.statut === 'PLANIFIEE' ? 'plan-card--primary' : 'plan-card--secondary'}`}
                  data-clickable="true"
                  tabIndex={0}
                  aria-label={`Ouvrir la tournée du ${formatDate(t.date)}`}
                  onClick={() => ctrl.select(t)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      ctrl.select(t);
                    }
                  }}
                >
                  <td data-label="Date">{formatDate(t.date)}</td>
                  <td data-label="Créneau">{CRENEAUX.find((c) => c.value === t.creneau)?.label || t.creneau}</td>
                  <td data-label="Chef d’équipe">{t.chefEquipeNom || '—'}</td>
                  <td data-label="Vergers">{t.nbVergers}</td>
                  <td className="plan-kg" data-label="Volume estimé">{formatKg(t.volumeEstimeKg)}</td>
                  <td data-label="Statut">
                    <Badge code={t.statut} />
                  </td>
                  <td data-label="Avancement">
                    <Avancement pct={t.avancementPct} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ctrl.selected && (
        <TourneeDrawer
          tournee={ctrl.selected}
          canCancel={isCollecte}
          escapeEnabled={!ctrl.toCancel && !ctrl.toDelete}
          onClose={ctrl.close}
          onCancel={ctrl.askCancel}
          onDelete={ctrl.askDelete}
        />
      )}

      <ConfirmDialog
        open={!!ctrl.toCancel}
        onClose={ctrl.dismissCancel}
        onConfirm={ctrl.confirmCancel}
        title="Annuler la tournée"
        confirmLabel={ctrl.busy ? 'Annulation…' : 'Annuler la tournée'}
      >
        {ctrl.toCancel && (
          <Alert variant="warning">
            La tournée du {formatDate(ctrl.toCancel.date)} ({creneauLabel(ctrl.toCancel.creneau)}) sera annulée : les
            ressources sont libérées et les demandes de récolte redeviennent « Validée ».
          </Alert>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={!!ctrl.toDelete}
        onClose={ctrl.dismissDelete}
        onConfirm={ctrl.confirmDelete}
        title="Supprimer la tournée"
        confirmLabel={ctrl.busy ? 'Suppression…' : 'Supprimer définitivement'}
      >
        {ctrl.toDelete && (
          <Alert variant="danger">
            La tournée du {formatDate(ctrl.toDelete.date)} ({creneauLabel(ctrl.toDelete.creneau)}) sera supprimée
            définitivement. Cette action est irréversible.
          </Alert>
        )}
      </ConfirmDialog>
    </div>
  );
}
