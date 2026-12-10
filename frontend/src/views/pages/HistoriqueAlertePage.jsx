import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft, FiCheck, FiCheckCircle, FiClock,
  FiLoader, FiXCircle,
} from 'react-icons/fi';

import { alerteService } from '../../services/alerteService.js';
import { formatDateTime } from '../../utils/format.js';
import { statusBadge } from '../../utils/statusVariants.js';
import Badge from '../components/ui/Badge.jsx';
import Card from '../components/ui/Card.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

/* ── Statut timeline ─────────────────────────────────────────────────────── */
const STEPS = [
  { label: 'Signalée',                icon: <FiClock />,       statuts: ['NOUVELLE', 'EN_COURS_DE_TRAITEMENT', 'TRAITEE', 'REJETEE'] },
  { label: 'Prise en charge',         icon: <FiLoader />,      statuts: ['EN_COURS_DE_TRAITEMENT', 'TRAITEE', 'REJETEE'] },
  { label: 'Clôturée / Rejetée',      icon: <FiCheckCircle />, statuts: ['TRAITEE', 'REJETEE'] },
];

function doneUpTo(statut) {
  if (statut === 'TRAITEE' || statut === 'REJETEE') return 2;
  if (statut === 'EN_COURS_DE_TRAITEMENT')           return 1;
  return 0; // NOUVELLE
}

function Timeline({ statut }) {
  const done   = doneUpTo(statut);
  const failed = statut === 'REJETEE';

  return (
    <div className="timeline">
      {STEPS.map((step, i) => {
        const isDone    = i <= done;
        const isCurrent = !isDone && i === done + 1;
        const state = isDone ? 'is-done' : isCurrent ? 'is-current' : 'is-todo';

        return (
          <React.Fragment key={step.label}>
            <div className={`timeline-step ${state}${i === done && failed ? ' is-failed' : ''}`}>
              <div className="timeline-dot">
                {isDone ? (i === done && failed ? <FiXCircle /> : <FiCheck />) : step.icon}
              </div>
              <span className="timeline-label">{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`timeline-line${i < done ? ' is-done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ── Detail row ─────────────────────────────────────────────────────────── */
function Row({ label, children }) {
  if (!children) return null;
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      gap: 'var(--sp-4)', flexWrap: 'wrap',
      padding: 'var(--sp-2) 0',
      borderBottom: '1px solid var(--c-border)',
    }}>
      <dt style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

/* ── Audit event card ───────────────────────────────────────────────────── */
function EventCard({ statut, date, commentaire }) {
  const badge = statusBadge(statut) ?? { label: statut, variant: 'default' };
  return (
    <div style={{
      display: 'flex', gap: 'var(--sp-3)', alignItems: 'flex-start',
      padding: 'var(--sp-3)',
      background: 'var(--c-surface-raised)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--c-border)',
    }}>
      <div style={{
        width: 10, height: 10, borderRadius: '50%',
        background: statut === 'REJETEE' ? 'var(--c-danger)'
                  : statut === 'TRAITEE' ? 'var(--c-success)'
                  : statut === 'EN_COURS_DE_TRAITEMENT' ? 'var(--c-primary)'
                  : 'var(--c-muted)',
        marginTop: 5, flexShrink: 0,
      }} />
      <div className="stack stack-xs" style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-2)', flexWrap: 'wrap' }}>
          <Badge code={statut} />
          {date && (
            <span style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-xs)' }}>
              {formatDateTime(date)}
            </span>
          )}
        </div>
        {commentaire && (
          <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--sp-1)' }}>
            {commentaire}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function HistoriqueAlertePage() {
  const { id } = useParams();
  const [alerte, setAlerte]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    alerteService.get(id)
      .then(setAlerte)
      .catch((e) => setError(e?.message || 'Alerte introuvable.'))
      .finally(() => setLoading(false));
  }, [id]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-16)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  /* ── Error ── */
  if (error || !alerte) {
    return (
      <div className="stack">
        <Link
          to="/collecte/alertes"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary-deep)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}
        >
          <FiArrowLeft /> Retour aux alertes
        </Link>
        <Card>
          <div style={{ textAlign: 'center', padding: 'var(--sp-10)' }}>
            <FiXCircle style={{ fontSize: '3rem', color: 'var(--c-danger)', marginBottom: 'var(--sp-4)' }} />
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-2)' }}>Alerte introuvable</p>
            <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)' }}>{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  /* ── Build a simple local event log from the alert's own fields ── */
  const events = [
    {
      statut: 'NOUVELLE',
      date: alerte.dateSignalement,
      commentaire: `Signalée par ${alerte.agriculteurNom || alerte.agriculteurId}`,
    },
  ];
  if (['EN_COURS_DE_TRAITEMENT', 'TRAITEE', 'REJETEE'].includes(alerte.statut)) {
    events.push({
      statut: 'EN_COURS_DE_TRAITEMENT',
      date: null,
      commentaire: alerte.responsableId
        ? `Prise en charge par le responsable (${alerte.responsableId})`
        : 'Prise en charge par le responsable.',
    });
  }
  if (alerte.statut === 'TRAITEE') {
    events.push({
      statut: 'TRAITEE',
      date: null,
      commentaire: alerte.commentaireTraitement || null,
    });
  }
  if (alerte.statut === 'REJETEE') {
    events.push({
      statut: 'REJETEE',
      date: null,
      commentaire: alerte.motifRejet || null,
    });
  }

  return (
    <div className="stack">
      {/* Back link */}
      <Link
        to="/collecte/alertes"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary-deep)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}
      >
        <FiArrowLeft /> Retour aux alertes
      </Link>

      <PageHeader
        title={`Historique — ${alerte.vergerNom || `Alerte ${alerte.id}`}`}
        subtitle={`Signalée le ${formatDateTime(alerte.dateSignalement)}`}
        actions={<Badge code={alerte.statut} />}
      />

      {/* ── Avancement ── */}
      <Card>
        <div className="stack">
          <h2 className="leaf-title">Avancement</h2>
          <Timeline statut={alerte.statut} />
          {alerte.statut === 'REJETEE' && alerte.motifRejet && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: 'var(--sp-3)',
              padding: 'var(--sp-4)',
              background: 'var(--c-danger-soft)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--c-danger)',
              marginTop: 'var(--sp-2)',
            }}>
              <FiXCircle style={{ fontSize: '1.4rem', color: 'var(--c-danger)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 700 }}>Motif du rejet</p>
                <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--sp-1)' }}>
                  {alerte.motifRejet}
                </p>
              </div>
            </div>
          )}
          {alerte.statut === 'TRAITEE' && alerte.commentaireTraitement && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: 'var(--sp-3)',
              padding: 'var(--sp-4)',
              background: 'var(--c-success-soft, #f0fdf4)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--c-success)',
              marginTop: 'var(--sp-2)',
            }}>
              <FiCheckCircle style={{ fontSize: '1.4rem', color: 'var(--c-success)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 700 }}>Commentaire de clôture</p>
                <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--sp-1)' }}>
                  {alerte.commentaireTraitement}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* ── Chronologie des événements ── */}
      <Card>
        <div className="stack">
          <h2 className="leaf-title">Chronologie</h2>
          {events.map((ev, i) => (
            <EventCard key={i} statut={ev.statut} date={ev.date} commentaire={ev.commentaire} />
          ))}
        </div>
      </Card>

      {/* ── Détails ── */}
      <Card>
        <h2 className="leaf-title" style={{ marginBottom: 'var(--sp-4)' }}>Détails</h2>
        <dl className="stack stack-sm">
          <Row label="Référence">{alerte.id}</Row>
          <Row label="Statut"><Badge code={alerte.statut} /></Row>
          <Row label="Verger">{alerte.vergerNom}</Row>
          <Row label="Agriculteur">{alerte.agriculteurNom}</Row>
          <Row label="Type"><Badge code={alerte.typeCode} /></Row>
          <Row label="Description">{alerte.description}</Row>
          {alerte.latitude && alerte.longitude && (
            <Row label="Position">
              {`${Number(alerte.latitude).toFixed(5)}, ${Number(alerte.longitude).toFixed(5)}`}
            </Row>
          )}
          <Row label="Date de signalement">{formatDateTime(alerte.dateSignalement)}</Row>
          {alerte.recolteId && (
            <Row label="Récolte créée">
              <Link to="/collecte/demandes" style={{ color: 'var(--c-primary-deep)' }}>
                {alerte.recolteId}
              </Link>
            </Row>
          )}
        </dl>
      </Card>
    </div>
  );
}
