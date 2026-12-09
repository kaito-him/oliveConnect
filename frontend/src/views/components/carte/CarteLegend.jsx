import React from 'react';
import './CarteLegend.css';

const MATURITE_COLORS = {
  // Hex values from theme.css (Leaflet SVG attributes can't resolve var()). Keep in sync with CarteLegend.
  VERTE: '#9CB687',          // --c-secondary
  EN_MATURATION: '#F2F098',  // --c-accent (drawn with an --c-ink outline)
  OPTIMALE: '#4A5E38',       // --c-primary-deep
  AVANCEE: '#B3402F'         // --c-danger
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
