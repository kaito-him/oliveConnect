import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiX } from 'react-icons/fi';

import { formatDateTime } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import MapView from '../map/MapView.jsx';

/**
 * Slide-in panel showing alert details and action buttons for RESPONSABLE_COLLECTE.
 *
 * @param {import('../../../models/Alerte.js').Alerte} alerte
 * @param {boolean} busy
 * @param {string} actionError
 * @param {() => void} onClose
 * @param {() => void} onPrendreEnCharge
 * @param {() => void} onCloturer
 * @param {() => void} onRejeter
 * @param {() => void} onTransformer
 */
export default function AlerteDetailPanel({
  alerte,
  busy,
  actionError,
  onClose,
  onPrendreEnCharge,
  onCloturer,
  onRejeter,
  onTransformer,
}) {
  const lat = Number(alerte.latitude);
  const lng = Number(alerte.longitude);
  const hasPos = Number.isFinite(lat) && Number.isFinite(lng);

  const markers = useMemo(() => hasPos
    ? [{ lat, lng, label: alerte.vergerNom || 'Position' }]
    : [], [hasPos, lat, lng, alerte.vergerNom]);

  const center = hasPos ? [lat, lng] : undefined;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Détail de l'alerte"
        style={{
          position: 'relative',
          width: 'min(420px, 100vw)',
          height: '100%',
          background: 'var(--c-surface)',
          borderLeft: '1px solid var(--c-border)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
          padding: 'var(--sp-4)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 'var(--font-size-lg)', margin: 0 }}>Détail de l'alerte</h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            style={{
              background: 'none', border: 'none', fontSize: '1.25rem',
              cursor: 'pointer', minWidth: '44px', minHeight: '44px',
            }}
          ><FiX /></button>
        </div>

        {/* Meta */}
        <dl className="stack stack-sm" style={{ fontSize: 'var(--font-size-sm)' }}>
          <Row label="Statut"><Badge code={alerte.statut} /></Row>
          <Row label="Type"><Badge code={alerte.typeCode} /></Row>
          <Row label="Verger">{alerte.vergerNom}</Row>
          <Row label="Agriculteur">{alerte.agriculteurNom}</Row>
          <Row label="Signalée le">{formatDateTime(alerte.dateSignalement)}</Row>
          <Row label="Description">
            <span style={{ whiteSpace: 'pre-wrap' }}>{alerte.description}</span>
          </Row>
          {alerte.commentaireTraitement && (
            <Row label="Commentaire">{alerte.commentaireTraitement}</Row>
          )}
          {alerte.motifRejet && (
            <Row label="Motif de rejet">{alerte.motifRejet}</Row>
          )}
          {alerte.recolteId && (
            <Row label="Récolte liée">
              <Link to={`/collecte/demandes`}>{alerte.recolteId}</Link>
            </Row>
          )}
        </dl>

        {/* Map */}
        {hasPos && (
          <MapView
            markers={markers}
            center={center}
            fitBounds={false}
            zoom={13}
            height="200px"
            ariaLabel="Position de l'alerte"
          />
        )}

        {/* Historique link */}
        <Link
          to={`/collecte/alertes/${alerte.id}`}
          style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-primary-deep)' }}
        >
          Voir l'historique →
        </Link>

        {/* Error */}
        {actionError && <Alert variant="danger">{actionError}</Alert>}

        {/* Actions */}
        <Actions
          alerte={alerte}
          busy={busy}
          onPrendreEnCharge={onPrendreEnCharge}
          onCloturer={onCloturer}
          onRejeter={onRejeter}
          onTransformer={onTransformer}
        />
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
      <dt style={{ color: 'var(--c-muted)', flexShrink: 0 }}>{label}</dt>
      <dd style={{ fontWeight: 500, textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

function Actions({ alerte, busy, onPrendreEnCharge, onCloturer, onRejeter, onTransformer }) {
  const s = alerte.statut;
  if (s === 'TRAITEE' || s === 'REJETEE') return null;

  return (
    <div className="stack stack-sm">
      {s === 'NOUVELLE' && (
        <Button style={{ minHeight: '48px' }} loading={busy} onClick={onPrendreEnCharge}>
          Prendre en charge
        </Button>
      )}
      {s === 'EN_COURS_DE_TRAITEMENT' && (
        <>
          <Button style={{ minHeight: '48px' }} loading={busy} onClick={onCloturer}>
            Clôturer
          </Button>
          <Button style={{ minHeight: '48px' }} variant="accent" loading={busy} onClick={onTransformer}>
            Transformer en collecte urgente
          </Button>
        </>
      )}
      {(s === 'NOUVELLE' || s === 'EN_COURS_DE_TRAITEMENT') && (
        <Button style={{ minHeight: '48px' }} variant="danger" loading={busy} onClick={onRejeter}>
          Rejeter
        </Button>
      )}
    </div>
  );
}
