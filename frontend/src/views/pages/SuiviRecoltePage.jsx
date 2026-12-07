import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiCheckCircle, FiClock, FiXCircle, FiAlertCircle,
  FiTruck, FiCalendar, FiPackage, FiArrowLeft,
} from 'react-icons/fi';

import { recolteService } from '../../services/recolteService.js';
import { MOTIFS } from '../../models/Recolte.js';
import { formatDate, formatDateTime, formatKg } from '../../utils/format.js';
import { statusBadge } from '../../utils/statusVariants.js';
import Badge from '../components/ui/Badge.jsx';
import Card from '../components/ui/Card.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

/* ── Timeline step definition ───────────────────────────────────────────── */
const STEPS = [
  { statuts: ['DECLAREE'],                                  label: 'Déclarée',              icon: <FiClock /> },
  { statuts: ['COMPLEMENT_DEMANDE'],                        label: 'Complément demandé',    icon: <FiAlertCircle /> },
  { statuts: ['VALIDEE', 'EN_COURS', 'RECOLTEE'],           label: 'Validée',               icon: <FiCheckCircle /> },
  { statuts: ['EN_COURS', 'RECOLTEE'],                      label: 'Tournée planifiée',     icon: <FiTruck /> },
  { statuts: ['RECOLTEE'],                                  label: 'Récoltée',              icon: <FiPackage /> },
];

/** Which step index is "done" for a given statut. */
function doneUpTo(statut) {
  if (statut === 'ANNULEE' || statut === 'REFUSEE') return -1;
  if (statut === 'RECOLTEE')          return 4;
  if (statut === 'EN_COURS')          return 3;
  if (statut === 'VALIDEE')           return 2;
  if (statut === 'COMPLEMENT_DEMANDE') return 1;
  return 0; // DECLAREE
}

function Timeline({ statut }) {
  const done = doneUpTo(statut);
  const failed = statut === 'ANNULEE' || statut === 'REFUSEE';

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, flexWrap: 'wrap' }}>
      {STEPS.map((step, i) => {
        const isDone    = !failed && i <= done;
        const isCurrent = !failed && i === done + 1;
        const color = isDone
          ? 'var(--c-primary)'
          : isCurrent
          ? 'var(--c-ink)'
          : '#c5c9bf';

        return (
          <React.Fragment key={step.label}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: '0 0 auto', minWidth: 72 }}>
              <div
                style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: isDone ? 'var(--c-primary)' : isCurrent ? 'var(--c-bg)' : 'var(--c-bg)',
                  border: `2px solid ${color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: isDone ? 'var(--c-ink)' : color,
                  fontSize: '1.1rem',
                  flexShrink: 0,
                }}
              >
                {step.icon}
              </div>
              <span style={{ fontSize: 'var(--font-size-xs)', color, textAlign: 'center', marginTop: 'var(--sp-1)', maxWidth: 68 }}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex: '1 1 24px', height: 2, alignSelf: 'flex-start', marginTop: 19,
                background: !failed && i < done ? 'var(--c-primary)' : '#c5c9bf',
                minWidth: 16,
              }} />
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
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap', padding: 'var(--sp-2) 0', borderBottom: '1px solid var(--c-border)' }}>
      <dt style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function SuiviRecoltePage() {
  const { id } = useParams();
  const [recolte, setRecolte] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    recolteService.get(id)
      .then(setRecolte)
      .catch((e) => setError(e?.message || 'Récolte introuvable.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-16)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !recolte) {
    return (
      <div className="stack">
        <Link to="/recoltes/declarer" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
          <FiArrowLeft /> Déclarer une récolte
        </Link>
        <Card>
          <div style={{ textAlign: 'center', padding: 'var(--sp-10)' }}>
            <FiXCircle style={{ fontSize: '3rem', color: 'var(--c-danger, #c0392b)', marginBottom: 'var(--sp-4)' }} />
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-2)' }}>Récolte introuvable</p>
            <p style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)' }}>{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  const { label: statutLabel, variant: statutVariant } = statusBadge(recolte.statut);
  const motifLabel = MOTIFS.find((m) => m.value === recolte.motif)?.label || recolte.motif;
  const isClosed   = ['RECOLTEE', 'ANNULEE', 'REFUSEE'].includes(recolte.statut);

  return (
    <div className="stack">
      <Link
        to="/recoltes/declarer"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--c-primary)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}
      >
        <FiArrowLeft /> Déclarer une récolte
      </Link>

      <PageHeader
        title={`Suivi — ${recolte.vergerNom || 'Récolte'}`}
        subtitle={`Déclarée le ${formatDateTime(recolte.dateDeclaration)}`}
        actions={<Badge code={recolte.statut} />}
      />

      {/* ── Timeline ── */}
      <Card>
        <div className="stack">
          <h2 style={{ fontSize: 'var(--font-size-base)', fontWeight: 700 }}>Avancement</h2>
          {(recolte.statut === 'REFUSEE' || recolte.statut === 'ANNULEE') ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)', padding: 'var(--sp-4)', background: 'var(--c-bg)', borderRadius: 'var(--radius)', border: '1px solid var(--c-border)' }}>
              <FiXCircle style={{ fontSize: '1.5rem', color: '#c0392b', flexShrink: 0 }} />
              <div>
                <p style={{ fontWeight: 700 }}>Récolte {statutLabel.toLowerCase()}</p>
                {recolte.motifRefus && <p style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)', marginTop: 'var(--sp-1)' }}>{recolte.motifRefus}</p>}
              </div>
            </div>
          ) : (
            <Timeline statut={recolte.statut} />
          )}
        </div>
      </Card>

      {/* ── Alertes contextuelles ── */}
      {recolte.statut === 'COMPLEMENT_DEMANDE' && recolte.messageComplement && (
        <Card>
          <div style={{ display: 'flex', gap: 'var(--sp-3)', alignItems: 'flex-start' }}>
            <FiAlertCircle style={{ fontSize: '1.4rem', color: '#B8860B', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontWeight: 700, marginBottom: 'var(--sp-1)' }}>Complément d'information demandé</p>
              <p style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)' }}>{recolte.messageComplement}</p>
            </div>
          </div>
        </Card>
      )}

      {/* ── Détails ── */}
      <Card>
        <h2 style={{ fontSize: 'var(--font-size-base)', fontWeight: 700, marginBottom: 'var(--sp-4)' }}>Détails de la récolte</h2>
        <dl className="stack stack-sm">
          <Row label="Statut"><Badge code={recolte.statut} /></Row>
          <Row label="Verger">{recolte.vergerNom}</Row>
          <Row label="Variété">{recolte.varieteNom || '—'}</Row>
          <Row label="Type de récolte"><Badge code={recolte.type} /></Row>
          {recolte.urgente
            ? <Row label="Motif d'urgence">{motifLabel}</Row>
            : <Row label="Date souhaitée">{formatDate(recolte.dateSouhaitee)}</Row>
          }
          <Row label="Quantité estimée">{formatKg(recolte.quantiteEstimeeKg)}</Row>
          {recolte.remarques && <Row label="Remarques">{recolte.remarques}</Row>}
          <Row label="Date de déclaration">{formatDateTime(recolte.dateDeclaration)}</Row>
          {recolte.tourneeId && (
            <Row label="Tournée planifiée">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
                <FiCalendar />
                {recolte.tourneeDate ? formatDate(recolte.tourneeDate) : recolte.tourneeId}
              </span>
            </Row>
          )}
        </dl>
      </Card>

      {/* ── Action ── */}
      {!isClosed && (
        <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
          <Link to="/recoltes/declarer" className="btn btn-ghost">
            Déclarer une autre récolte
          </Link>
        </div>
      )}
    </div>
  );
}
