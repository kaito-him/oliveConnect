import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiAlertCircle, FiArrowLeft, FiCheck,
  FiClock, FiCheckCircle, FiXCircle, FiLoader,
} from 'react-icons/fi';

import { alerteService } from '../../services/alerteService.js';
import { formatDateTime } from '../../utils/format.js';
import { statusBadge } from '../../utils/statusVariants.js';
import Badge from '../components/ui/Badge.jsx';
import Card from '../components/ui/Card.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

/* ── Timeline ───────────────────────────────────────────────────────────── */
const STEPS = [
  { statuts: ['NOUVELLE', 'EN_COURS_DE_TRAITEMENT', 'TRAITEE'],
    label: 'Signalée', icon: <FiClock /> },
  { statuts: ['EN_COURS_DE_TRAITEMENT', 'TRAITEE'],
    label: 'En cours de traitement', icon: <FiLoader /> },
  { statuts: ['TRAITEE'],
    label: 'Traitée', icon: <FiCheckCircle /> },
];

function doneUpTo(statut) {
  if (statut === 'REJETEE') return -1;
  if (statut === 'TRAITEE')               return 2;
  if (statut === 'EN_COURS_DE_TRAITEMENT') return 1;
  return 0; // NOUVELLE
}

function Timeline({ statut }) {
  const done   = doneUpTo(statut);
  const failed = statut === 'REJETEE';

  return (
    <div className="timeline">
      {STEPS.map((step, i) => {
        const isDone    = !failed && i <= done;
        const isCurrent = !failed && i === done + 1;
        const state = isDone ? 'is-done' : isCurrent ? 'is-current' : 'is-todo';

        return (
          <React.Fragment key={step.label}>
            <div className={`timeline-step ${state}`}>
              <div className="timeline-dot">
                {isDone ? <FiCheck /> : step.icon}
              </div>
              <span className="timeline-label">{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`timeline-line${!failed && i < done ? ' is-done' : ''}`} />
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

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function SuiviAlertePage() {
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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-16)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !alerte) {
    return (
      <div className="stack">
        <Link
          to="/alertes/signaler"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary-deep)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}
        >
          <FiArrowLeft /> Signaler une alerte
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

  const isClosed = ['TRAITEE', 'REJETEE'].includes(alerte.statut);

  return (
    <div className="stack">
      <Link
        to="/alertes/signaler"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary-deep)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}
      >
        <FiArrowLeft /> Signaler une alerte
      </Link>

      <PageHeader
        title={`Suivi — ${alerte.vergerNom || 'Alerte'}`}
        subtitle={`Signalée le ${formatDateTime(alerte.dateSignalement)}`}
        actions={<Badge code={alerte.statut} />}
      />

      {/* ── Timeline ── */}
      <Card>
        <div className="stack">
          <h2 className="leaf-title">Avancement</h2>
          {alerte.statut === 'REJETEE' ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 'var(--sp-3)',
              padding: 'var(--sp-4)',
              background: 'var(--c-danger-soft)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--c-danger)',
            }}>
              <FiXCircle style={{ fontSize: '1.5rem', color: 'var(--c-danger)', flexShrink: 0 }} />
              <div>
                <p style={{ fontWeight: 700 }}>Alerte rejetée</p>
                {alerte.motifRejet && (
                  <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--sp-1)' }}>
                    {alerte.motifRejet}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <Timeline statut={alerte.statut} />
          )}
        </div>
      </Card>

      {/* ── Commentaire de traitement ── */}
      {alerte.statut === 'TRAITEE' && alerte.commentaireTraitement && (
        <Card>
          <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'flex-start' }}>
            <FiAlertCircle style={{ fontSize: '1.4rem', color: 'var(--c-success)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontWeight: 700, marginBottom: 'var(--sp-1)' }}>Commentaire du responsable</p>
              <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)' }}>
                {alerte.commentaireTraitement}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ── Récolte urgente créée ── */}
      {alerte.recolteId && (
        <Card>
          <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'flex-start' }}>
            <FiCheckCircle style={{ fontSize: '1.4rem', color: 'var(--c-primary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontWeight: 700, marginBottom: 'var(--sp-1)' }}>Récolte urgente créée</p>
              <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)' }}>
                Votre alerte a déclenché une collecte urgente.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ── Détails ── */}
      <Card>
        <h2 className="leaf-title" style={{ marginBottom: 'var(--sp-4)' }}>Détails de l'alerte</h2>
        <dl className="stack stack-sm">
          <Row label="Statut"><Badge code={alerte.statut} /></Row>
          <Row label="Verger">{alerte.vergerNom}</Row>
          <Row label="Type d'alerte">
            {alerte.typeLibelle
              ? <Badge code={alerte.typeCode} />
              : alerte.typeCode}
          </Row>
          <Row label="Description">{alerte.description}</Row>
          {alerte.latitude && alerte.longitude && (
            <Row label="Position">
              {`${Number(alerte.latitude).toFixed(5)}, ${Number(alerte.longitude).toFixed(5)}`}
            </Row>
          )}
          <Row label="Date de signalement">{formatDateTime(alerte.dateSignalement)}</Row>
        </dl>
      </Card>

      {/* ── Action ── */}
      {!isClosed && (
        <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
          <Link to="/alertes/signaler" className="btn btn-ghost">
            Signaler une autre alerte
          </Link>
        </div>
      )}
    </div>
  );
}
