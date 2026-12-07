import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';

import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
      <dt style={{ color: '#5a6a4e' }}>{label}</dt>
      <dd style={{ fontWeight: 600, textAlign: 'right' }}>{children}</dd>
    </div>
  );
}

/**
 * Shown after a successful alert report.
 * @param {import('../../../models/Alerte.js').Alerte} alerte
 * @param {() => void} onAnother
 */
export default function ConfirmationAlerte({ alerte, onAnother }) {
  return (
    <Card>
      <div className="stack" role="status">
        <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Alerte signalée <FiCheckCircle style={{ verticalAlign: 'middle', color: 'var(--c-primary)' }} /></h2>
        <p>Votre alerte a été transmise au responsable de collecte. Vous serez notifié de son traitement.</p>
        <dl className="stack stack-sm">
          <Row label="Statut">
            <Badge code={alerte.statut} />
          </Row>
          <Row label="Verger">{alerte.vergerNom}</Row>
          <Row label="Type">{alerte.typeLibelle || alerte.typeCode}</Row>
          <Row label="Description">{alerte.description}</Row>
        </dl>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)' }}>
          <Link to={`/suivi/alertes/${encodeURIComponent(alerte.id)}`} className="btn btn-primary">
            Suivre mon alerte
          </Link>
          <Button variant="secondary" onClick={onAnother}>
            Signaler une autre alerte
          </Button>
        </div>
      </div>
    </Card>
  );
}
