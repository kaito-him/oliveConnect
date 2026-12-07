import React from 'react';
import { useCalendrierController } from '../../controllers/useCalendrierController.js';
import CalendrierGrid from '../components/calendrier/CalendrierGrid.jsx';
import PeriodeSwitcher from '../components/calendrier/PeriodeSwitcher.jsx';
import TourneeQuickView from '../components/calendrier/TourneeQuickView.jsx';
import './CalendrierPage.css';

export default function CalendrierPage() {
  const controller = useCalendrierController();

  if (controller.loading) {
    return (
      <div className="calendrier-page">
        <div className="calendrier-page__loading">Chargement du calendrier...</div>
      </div>
    );
  }

  if (controller.error) {
    return (
      <div className="calendrier-page">
        <div className="calendrier-page__error">{controller.error}</div>
      </div>
    );
  }

  return (
    <div className="calendrier-page">
      <header className="calendrier-page__header">
        <h1 className="calendrier-page__title">Calendrier des tournées</h1>
      </header>

      <div className="calendrier-page__controls">
        <PeriodeSwitcher
          periodType={controller.periodType}
          onPeriodTypeChange={controller.setPeriodType}
          onPrevious={controller.goToPrevious}
          onNext={controller.goToNext}
          onToday={controller.goToToday}
        />

        <div className="calendrier-page__filters">
          <div className="calendrier-page__filter-group">
            <label htmlFor="type-filter" className="calendrier-page__filter-label">
              Type de ressource
            </label>
            <select
              id="type-filter"
              value={controller.typeFilter}
              onChange={e => controller.setTypeFilter(e.target.value)}
              className="calendrier-page__select"
            >
              <option value="">Tous</option>
              <option value="OUVRIER">Ouvriers</option>
              <option value="TRACTEUR">Tracteurs</option>
              <option value="BENNE">Bennes</option>
              <option value="CHEF">Chefs d'équipe</option>
            </select>
          </div>

          <div className="calendrier-page__filter-group">
            <label className="calendrier-page__checkbox-label">
              <input
                type="checkbox"
                checked={controller.showDisponibilites}
                onChange={e => controller.setShowDisponibilites(e.target.checked)}
                className="calendrier-page__checkbox"
              />
              <span>Afficher les disponibilités</span>
            </label>
          </div>
        </div>
      </div>

      <div className="calendrier-page__legend">
        <div className="calendrier-page__legend-item">
          <div className="calendrier-page__legend-box calendrier-page__legend-box--occupied" />
          <span>Occupé</span>
        </div>
        <div className="calendrier-page__legend-item">
          <div className="calendrier-page__legend-box calendrier-page__legend-box--available" />
          <span>Disponible</span>
        </div>
      </div>

      <main className="calendrier-page__main">
        <CalendrierGrid
          calendrier={controller.calendrier}
          showDisponibilites={controller.showDisponibilites}
          onCellClick={controller.setSelectedTournee}
        />
      </main>

      {controller.selectedTournee && (
        <TourneeQuickView
          tourneeId={controller.selectedTournee}
          onClose={() => controller.setSelectedTournee(null)}
        />
      )}
    </div>
  );
}
