import React from 'react';
import './CarteLegend.css';

const MATURITE_COLORS = {
  VERTE: 'var(--c-secondary)',
  EN_MATURATION: 'var(--c-accent)',
  OPTIMALE: 'var(--c-primary)',
  AVANCEE: '#B3402F'
};

const MATURITE_LABELS = {
  VERTE: 'Verte',
  EN_MATURATION: 'En maturation',
  OPTIMALE: 'Optimale',
  AVANCEE: 'Avancée'
};

const STATUT_STYLES = {
  AUCUNE: 'aucun',
  EN_ATTENTE: 'pointillé',
  PLANIFIEE: 'simple',
  EN_COURS: 'double',
  RECOLTEE: 'épais'
};

export default function CarteLegend() {
  return (
    <div className="carte-legend">
      <div className="carte-legend__section">
        <h3 className="carte-legend__title">Maturité (couleur)</h3>
        <div className="carte-legend__items">
          {Object.entries(MATURITE_LABELS).map(([key, label]) => (
            <div key={key} className="carte-legend__item">
              <div
                className="carte-legend__circle"
                style={{ backgroundColor: MATURITE_COLORS[key] }}
                aria-hidden="true"
              />
              <span className="carte-legend__text">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="carte-legend__section">
        <h3 className="carte-legend__title">Statut de récolte (bordure)</h3>
        <div className="carte-legend__items">
          {Object.entries(STATUT_STYLES).map(([key, style]) => (
            <div key={key} className="carte-legend__item">
              <div
                className={`carte-legend__circle carte-legend__circle--${key.toLowerCase()}`}
                aria-hidden="true"
              />
              <span className="carte-legend__text">{key.replace('_', ' ').toLowerCase()} = {style}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
