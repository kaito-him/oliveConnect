import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './PeriodeSwitcher.css';

export default function PeriodeSwitcher({
  periodType,
  onPeriodTypeChange,
  onPrevious,
  onNext,
  onToday
}) {
  return (
    <div className="periode-switcher">
      <div className="periode-switcher__type">
        <button
          onClick={() => onPeriodTypeChange('semaine')}
          className={`periode-switcher__btn ${
            periodType === 'semaine' ? 'periode-switcher__btn--active' : ''
          }`}
        >
          Semaine
        </button>
        <button
          onClick={() => onPeriodTypeChange('mois')}
          className={`periode-switcher__btn ${
            periodType === 'mois' ? 'periode-switcher__btn--active' : ''
          }`}
        >
          Mois
        </button>
      </div>

      <div className="periode-switcher__nav">
        <button
          onClick={onPrevious}
          className="periode-switcher__nav-btn"
          aria-label="Période précédente"
        >
          <FiChevronLeft />
        </button>
        <button
          onClick={onToday}
          className="periode-switcher__today"
        >
          Aujourd'hui
        </button>
        <button
          onClick={onNext}
          className="periode-switcher__nav-btn"
          aria-label="Période suivante"
        >
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
}
