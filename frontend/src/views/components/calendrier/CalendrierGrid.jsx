import React from 'react';
import './CalendrierGrid.css';

const CRENEAU_LABELS = {
  MATIN: 'Matin',
  APRES_MIDI: 'Après-midi',
  JOURNEE: 'Journée'
};

const TYPE_LABELS = {
  OUVRIER: 'Ouvriers',
  TRACTEUR: 'Tracteurs',
  BENNE: 'Bennes',
  CHEF: 'Chefs d\'équipe'
};

export default function CalendrierGrid({ 
  calendrier, 
  showDisponibilites,
  onCellClick 
}) {
  if (!calendrier) return null;

  // Extract unique dates
  const dates = [];
  let currentDate = new Date(calendrier.debut);
  const endDate = new Date(calendrier.fin);
  
  while (currentDate <= endDate) {
    dates.push(currentDate.toISOString().split('T')[0]);
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Group resources by type
  const groupedResources = {};
  calendrier.ressources.forEach(r => {
    if (!groupedResources[r.type]) {
      groupedResources[r.type] = [];
    }
    groupedResources[r.type].push(r);
  });

  // Build case lookup: `${date}_${creneau}_${type}_${id}` → case
  const caseLookup = {};
  calendrier.cases.forEach(c => {
    const key = `${c.date}_${c.creneau}_${c.ressourceType}_${c.ressourceId}`;
    caseLookup[key] = c;
  });

  const getCellData = (date, creneau, type, ressourceId) => {
    const key = `${date}_${creneau}_${type}_${ressourceId}`;
    return caseLookup[key] || null;
  };

  const handleCellClick = (cellData) => {
    if (cellData && cellData.tourneeId && onCellClick) {
      onCellClick(cellData.tourneeId);
    }
  };

  const renderCell = (date, creneau, type, ressourceId) => {
    const cellData = getCellData(date, creneau, type, ressourceId);
    const isFree = !cellData;
    const shouldHighlight = showDisponibilites && isFree;

    const cellClass = `calendrier-grid__cell ${
      cellData ? 'calendrier-grid__cell--occupied' : ''
    } ${shouldHighlight ? 'calendrier-grid__cell--available' : ''}`;

    return (
      <div
        key={`${date}_${creneau}_${type}_${ressourceId}`}
        className={cellClass}
        onClick={() => handleCellClick(cellData)}
        style={{
          cursor: cellData ? 'pointer' : 'default'
        }}
      >
        {cellData && (
          <span className="calendrier-grid__cell-label">
            {cellData.tourneeStatut}
          </span>
        )}
      </div>
    );
  };

  const renderResourceRow = (type, ressource) => {
    return (
      <div key={ressource.id} className="calendrier-grid__row">
        <div className="calendrier-grid__resource-cell">
          {ressource.nom}
        </div>
        {dates.map(date => (
          <div key={date} className="calendrier-grid__day-cell">
            <div className="calendrier-grid__half-cell">
              {renderCell(date, 'MATIN', type, ressource.id)}
            </div>
            <div className="calendrier-grid__half-cell">
              {renderCell(date, 'APRES_MIDI', type, ressource.id)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="calendrier-grid">
      <div className="calendrier-grid__container">
        {/* Header */}
        <div className="calendrier-grid__header">
          <div className="calendrier-grid__resource-header">Ressource</div>
          {dates.map(date => {
            const d = new Date(date);
            return (
              <div key={date} className="calendrier-grid__date-header">
                <div className="calendrier-grid__date">
                  {d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                </div>
                <div className="calendrier-grid__creneaux">
                  <span>M</span>
                  <span>A-M</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Body: grouped by resource type */}
        {Object.entries(groupedResources).map(([type, resources]) => (
          <div key={type} className="calendrier-grid__group">
            <div className="calendrier-grid__group-header">
              {TYPE_LABELS[type] || type}
            </div>
            {resources.map(r => renderResourceRow(type, r))}
          </div>
        ))}
      </div>
    </div>
  );
}
