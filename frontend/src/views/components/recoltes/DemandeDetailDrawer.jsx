import React, { useEffect, useMemo } from 'react';
import { FiX } from 'react-icons/fi';

import { MOTIFS } from '../../../models/Recolte.js';
import { formatDate, formatDateTime, formatKg } from '../../../utils/format.js';
import '../../../styles/planning.css';
import MapView from '../map/MapView.jsx';
import Alert from '../ui/Alert.jsx';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Spinner from '../ui/Spinner.jsx';

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
      <dt style={{ color: 'var(--c-muted)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

/**
 * Right-hand panel with the details of a demande.
 *
 * @param {import('../../../models/Recolte.js').Recolte} demande
 * @param {import('../../../models/Verger.js').Verger|null} verger
 * @param {boolean} vergerLoading
 * @param {boolean} busy
 * @param {string} error
 * @param {boolean} escapeEnabled  false while a modal opened from the drawer is on top
 * @param {() => void} onClose
 * @param {() => void} onAccept
 * @param {() => void} onRefuse
 * @param {() => void} onComplement
 */
export default function DemandeDetailDrawer({
  demande,
  verger,
  vergerLoading,
  busy,
  error,
  escapeEnabled,
  onClose,
  onAccept,
  onRefuse,
  onComplement,
}) {
  useEffect(() => {
    if (!escapeEnabled) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [escapeEnabled, onClose]);

  const markers = useMemo(
    () => (verger && verger.hasPosition ? [{ lat: Number(verger.latitude), lng: Number(verger.longitude), label: verger.nom }] : []),
    [verger]
  );

  const motifLabel = MOTIFS.find((m) => m.value === demande.motif)?.label || demande.motif;

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, background: 'rgb(31 42 24 / 0.4)', zIndex: 90 }}
      />
      <aside
        role="dialog"
        aria-label={`Demande de récolte de ${demande.agriculteurNom}`}
        className="plan-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(480px, 100%)',
          background: 'var(--c-surface)',
          borderLeft: '1px solid var(--c-border)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 91,
          overflowY: 'auto',
        }}
      >
        <div className="stack">
          <div className="plan-drawer-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--sp-2)' }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Demande de récolte</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              style={{
                background: 'none',
                border: 'none',
                fontSize: 'var(--font-size-xl)',
                cursor: 'pointer',
                color: 'var(--c-ink)',
                minWidth: '44px',
                minHeight: '44px',
              }}
            >
              <FiX />
            </button>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          <dl className="stack stack-sm">
            <Row label="Agriculteur">{demande.agriculteurNom}</Row>
            <Row label="Verger">{demande.vergerNom}</Row>
            <Row label="Variété">{demande.varieteNom || '—'}</Row>
            <Row label="Type">
              <Badge code={demande.type} />
            </Row>
            {demande.urgente ? (
              <Row label="Motif">{motifLabel}</Row>
            ) : (
              <Row label="Date souhaitée">{formatDate(demande.dateSouhaitee)}</Row>
            )}
            <Row label="Quantité estimée">{formatKg(demande.quantiteEstimeeKg)}</Row>
            <Row label="Déclarée le">{formatDateTime(demande.dateDeclaration)}</Row>
            <Row label="Statut">
              <Badge code={demande.statut} />
            </Row>
            {verger?.maturite && (
              <Row label="Maturité du verger">
                <Badge code={verger.maturite} />
              </Row>
            )}
          </dl>

          {demande.remarques && (
            <div>
              <strong>Remarques</strong>
              <p style={{ whiteSpace: 'pre-wrap' }}>{demande.remarques}</p>
            </div>
          )}
          {demande.statut === 'COMPLEMENT_DEMANDE' && demande.messageComplement && (
            <Alert variant="warning" title="Complément demandé">
              {demande.messageComplement}
            </Alert>
          )}

          <div>
            <strong>Position du verger</strong>
            {vergerLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-6)' }}>
                <Spinner />
              </div>
            ) : markers.length > 0 ? (
              <div style={{ marginTop: 'var(--sp-2)' }}>
                <MapView markers={markers} fitBounds height="200px" ariaLabel={`Position du verger ${demande.vergerNom}`} />
              </div>
            ) : (
              <p style={{ color: 'var(--c-muted)' }}>Position indisponible.</p>
            )}
          </div>

          <div className="stack stack-sm plan-drawer-foot">
            <Button onClick={onAccept} loading={busy} style={{ minHeight: '44px' }}>
              Accepter
            </Button>
            {demande.statut === 'DECLAREE' && (
              <Button variant="accent" onClick={onComplement} disabled={busy} style={{ minHeight: '44px' }}>
                Demander un complément
              </Button>
            )}
            <Button variant="danger" onClick={onRefuse} disabled={busy} style={{ minHeight: '44px' }}>
              Refuser
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
