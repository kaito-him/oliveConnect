import React, { useState, useEffect } from 'react';
import { tourneeService } from '../../../services/tourneeService.js';
import './TourneeQuickView.css';

export default function TourneeQuickView({ tourneeId, onClose }) {
  const [tournee, setTournee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!tourneeId) return;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await tourneeService.getTournee(tourneeId);
        setTournee(data);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [tourneeId]);

  if (!tourneeId) return null;

  return (
    <div className="tournee-quick-view-overlay" onClick={onClose}>
      <div className="tournee-quick-view" onClick={e => e.stopPropagation()}>
        <div className="tournee-quick-view__header">
          <h2 className="tournee-quick-view__title">Tournée</h2>
          <button
            onClick={onClose}
            className="tournee-quick-view__close"
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="tournee-quick-view__content">
          {loading && <p>Chargement...</p>}
          {error && <p className="tournee-quick-view__error">{error}</p>}
          
          {tournee && (
            <>
              <div className="tournee-quick-view__field">
                <span className="tournee-quick-view__label">Date :</span>
                <span className="tournee-quick-view__value">
                  {new Date(tournee.date).toLocaleDateString('fr-FR')}
                </span>
              </div>

              <div className="tournee-quick-view__field">
                <span className="tournee-quick-view__label">Créneau :</span>
                <span className="tournee-quick-view__value">{tournee.creneau}</span>
              </div>

              <div className="tournee-quick-view__field">
                <span className="tournee-quick-view__label">Statut :</span>
                <span className="tournee-quick-view__value">{tournee.statut}</span>
              </div>

              {tournee.chefEquipeNom && (
                <div className="tournee-quick-view__field">
                  <span className="tournee-quick-view__label">Chef d'équipe :</span>
                  <span className="tournee-quick-view__value">{tournee.chefEquipeNom}</span>
                </div>
              )}

              {tournee.etapes && tournee.etapes.length > 0 && (
                <div className="tournee-quick-view__field">
                  <span className="tournee-quick-view__label">Étapes :</span>
                  <span className="tournee-quick-view__value">{tournee.etapes.length}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
