import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';

import { MOTIFS } from '../../../models/Recolte.js';
import { formatDate, formatKg } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
      <dt style={{ color: 'var(--c-secondary)' }}>{label}</dt>
      <dd style={{ fontWeight: 600, textAlign: 'right', color: 'var(--c-bg)' }}>{children}</dd>
    </div>
  );
}

/**
 * Shown after a successful declaration.
 * @param {import('../../../models/Recolte.js').Recolte} recolte
 * @param {() => void} onAnother
 */
export default function ConfirmationRecolte({ recolte, onAnother }) {
  const motifLabel = MOTIFS.find((m) => m.value === recolte.motif)?.label || recolte.motif;
  return (
    <Card className="confirm-card">
      <div className="stack" role="status">
        <h2 className="confirm-title">Récolte déclarée <FiCheckCircle className="confirm-check" aria-hidden="true" /></h2>
        <p>Votre demande a été transmise au responsable de collecte. Vous serez notifié de sa décision.</p>
        <dl className="stack stack-sm">
          <Row label="Statut">
            <Badge code={recolte.statut} />
          </Row>
          <Row label="Verger">{recolte.vergerNom}</Row>
          <Row label="Variété">{recolte.varieteNom || '—'}</Row>
          <Row label="Type">
            <Badge code={recolte.type} />
          </Row>
          {recolte.urgente ? (
            <Row label="Motif">{motifLabel}</Row>
          ) : (
            <Row label="Date souhaitée">{formatDate(recolte.dateSouhaitee)}</Row>
          )}
          <Row label="Quantité estimée">{formatKg(recolte.quantiteEstimeeKg)}</Row>
          {recolte.remarques && <Row label="Remarques">{recolte.remarques}</Row>}
        </dl>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)' }}>
          <Link to={`/suivi/recoltes/${encodeURIComponent(recolte.id)}`} className="btn btn-accent">
            Suivre ma récolte
          </Link>
          <Button variant="ghost" onClick={onAnother}>
            Déclarer une autre récolte
          </Button>
        </div>
      </div>
    </Card>
  );
}
