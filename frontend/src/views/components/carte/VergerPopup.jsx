import React from 'react';
import { Link } from 'react-router-dom';
import './VergerPopup.css';

const MATURITE_LABELS = {
  VERTE: 'Verte',
  EN_MATURATION: 'En maturation',
  OPTIMALE: 'Optimale',
  AVANCEE: 'Avancée'
};

const STATUT_LABELS = {
  AUCUNE: 'Aucune',
  EN_ATTENTE: 'En attente',
  PLANIFIEE: 'Planifiée',
  EN_COURS: 'En cours',
  RECOLTEE: 'Récoltée'
};

export default function VergerPopup({ verger, onClose, isDetail }) {
  if (!verger) return null;

  return (
    <div className="verger-popup-overlay" onClick={onClose}>
      <div className="verger-popup" onClick={e => e.stopPropagation()}>
        <div className="verger-popup__header">
          <h2 className="verger-popup__title">
            {isDetail && verger.nom ? verger.nom : 'Verger'}
          </h2>
          <button
            onClick={onClose}
            className="verger-popup__close"
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="verger-popup__content">
          <div className="verger-popup__field">
            <span className="verger-popup__label">Variété :</span>
            <span className="verger-popup__value">{verger.varieteNom}</span>
          </div>

          <div className="verger-popup__field">
            <span className="verger-popup__label">Maturité :</span>
            <span className="verger-popup__value">
              {MATURITE_LABELS[verger.maturite] || verger.maturite}
            </span>
          </div>

          <div className="verger-popup__field">
            <span className="verger-popup__label">Statut de récolte :</span>
            <span className="verger-popup__value">
              {STATUT_LABELS[verger.statutRecolte] || verger.statutRecolte}
            </span>
          </div>

          {isDetail && (
            <>
              {verger.parcelle && (
                <div className="verger-popup__field">
                  <span className="verger-popup__label">Parcelle :</span>
                  <span className="verger-popup__value">{verger.parcelle}</span>
                </div>
              )}

              {verger.superficieHa && (
                <div className="verger-popup__field">
                  <span className="verger-popup__label">Superficie :</span>
                  <span className="verger-popup__value">{verger.superficieHa} ha</span>
                </div>
              )}

              {verger.agriculteurNom && (
                <div className="verger-popup__field">
                  <span className="verger-popup__label">Agriculteur :</span>
                  <span className="verger-popup__value">{verger.agriculteurNom}</span>
                </div>
              )}

              {verger.recolteActiveId && (
                <div className="verger-popup__actions">
                  <Link
                    to={`/suivi/recoltes/${verger.recolteActiveId}`}
                    className="verger-popup__link"
                  >
                    Voir la récolte active
                  </Link>
                </div>
              )}

              {verger.alertesOuvertesCount > 0 && (
                <div className="verger-popup__alert">
                  {verger.alertesOuvertesCount} alerte{verger.alertesOuvertesCount > 1 ? 's' : ''} ouverte{verger.alertesOuvertesCount > 1 ? 's' : ''}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
