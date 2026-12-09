import React from 'react';
import './CarteFilters.css';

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

export default function CarteFilters({
  filterMaturite,
  setFilterMaturite,
  filterVariete,
  setFilterVariete,
  filterStatut,
  setFilterStatut,
  filterMesVergers,
  setFilterMesVergers,
  varietes,
  maturites,
  statuts,
  isLoggedIn,
  isFarmer
}) {
  return (
    <div className="carte-filters">
      <h2 className="carte-filters__title">Filtres</h2>
      
      <div className="carte-filters__group">
        <label htmlFor="filter-maturite" className="carte-filters__label">
          Maturité
        </label>
        <select
          id="filter-maturite"
          value={filterMaturite}
          onChange={e => setFilterMaturite(e.target.value)}
          className="carte-filters__select"
        >
          <option value="">Toutes</option>
          {maturites.map(m => (
            <option key={m} value={m}>{MATURITE_LABELS[m] || m}</option>
          ))}
        </select>
      </div>

      <div className="carte-filters__group">
        <label htmlFor="filter-variete" className="carte-filters__label">
          Variété
        </label>
        <select
          id="filter-variete"
          value={filterVariete}
          onChange={e => setFilterVariete(e.target.value)}
          className="carte-filters__select"
        >
          <option value="">Toutes</option>
          {varietes.map(v => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>

      <div className="carte-filters__group">
        <label htmlFor="filter-statut" className="carte-filters__label">
          Statut de récolte
        </label>
        <select
          id="filter-statut"
          value={filterStatut}
          onChange={e => setFilterStatut(e.target.value)}
          className="carte-filters__select"
        >
          <option value="">Tous</option>
          {statuts.map(s => (
            <option key={s} value={s}>{STATUT_LABELS[s] || s}</option>
          ))}
        </select>
      </div>

      {isLoggedIn && isFarmer && (
        <div className="carte-filters__group carte-filters__group--checkbox">
          <label className="carte-filters__checkbox-label">
            <input
              type="checkbox"
              checked={filterMesVergers}
              onChange={e => setFilterMesVergers(e.target.checked)}
              className="carte-filters__checkbox"
            />
            <span>Mes vergers uniquement</span>
          </label>
        </div>
      )}
    </div>
  );
}
