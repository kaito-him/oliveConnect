import React from 'react';
import './KpiCard.css';

export default function KpiCard({ title, value, unit, loading }) {
  if (loading) {
    return (
      <div className="kpi-card">
        <div className="kpi-card__skeleton" />
      </div>
    );
  }

  return (
    <div className="kpi-card">
      <h3 className="kpi-card__title">{title}</h3>
      <div className="kpi-card__value">
        {value}
        {unit && <span className="kpi-card__unit">{unit}</span>}
      </div>
    </div>
  );
}
