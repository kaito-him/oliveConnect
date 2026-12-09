import React from 'react';
import { useDashboardController } from '../../controllers/useDashboardController.js';
import KpiCard from '../components/charts/KpiCard.jsx';
import BarChart from '../components/charts/BarChart.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import './DashboardPage.css';

export default function DashboardPage() {
  const controller = useDashboardController();

  if (controller.error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-page__error">{controller.error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-page__header">
        <h1 className="dashboard-page__title">Tableau de bord</h1>

        <div className="dashboard-page__period">
          <label htmlFor="period-select" className="visually-hidden">
            Période
          </label>
          <select
            id="period-select"
            value={controller.periodType}
            onChange={e => controller.setPeriodType(e.target.value)}
            className="dashboard-page__select"
          >
            <option value="7j">7 derniers jours</option>
            <option value="30j">30 derniers jours</option>
            <option value="saison">Saison en cours</option>
            <option value="personnalise">Période personnalisée</option>
          </select>
        </div>
      </header>

      {controller.periodType === 'personnalise' && (
        <div className="dashboard-page__custom-period">
          <div className="dashboard-page__date-group">
            <label htmlFor="custom-debut">Début</label>
            <input
              type="date"
              id="custom-debut"
              value={controller.customDebut}
              onChange={e => controller.setCustomDebut(e.target.value)}
              className="dashboard-page__date-input"
            />
          </div>
          <div className="dashboard-page__date-group">
            <label htmlFor="custom-fin">Fin</label>
            <input
              type="date"
              id="custom-fin"
              value={controller.customFin}
              onChange={e => controller.setCustomFin(e.target.value)}
              className="dashboard-page__date-input"
            />
          </div>
          <button
            onClick={controller.reload}
            className="dashboard-page__apply-btn"
          >
            Appliquer
          </button>
        </div>
      )}

      <main className="dashboard-page__content">
        {/* Hero KPIs */}
        <section className="dashboard-page__kpis">
          <KpiCard
            title="Rendement moyen"
            value={controller.dashboard?.rendementKgParHa.toFixed(1) || '0.0'}
            unit="kg/ha"
            loading={controller.loading}
          />
          <KpiCard
            title="Délai moyen"
            value={controller.dashboard?.delaiMoyenJours.toFixed(1) || '0.0'}
            unit="jours"
            loading={controller.loading}
          />
          <KpiCard
            title="Taux remplissage bennes"
            value={controller.dashboard?.tauxRemplissageBennesPct.toFixed(1) || '0.0'}
            unit="%"
            loading={controller.loading}
          />
        </section>

        {/* Charts Grid */}
        {controller.dashboard && !controller.loading && (
          <>
            <section className="dashboard-page__charts">
              <BarChart
                data={controller.dashboard.rendementParVariete}
                title="Rendement par variété"
                xKey="variete"
                yKey="kgParHa"
                color="var(--c-primary)"
              />

              <DonutChart
                data={controller.dashboard.recoltesParStatut}
                title="Récoltes par statut"
                labelKey="statut"
                valueKey="count"
              />
            </section>

            <section className="dashboard-page__charts">
              <BarChart
                data={controller.dashboard.tourneesParStatut}
                title="Tournées par statut"
                xKey="statut"
                yKey="count"
                color="var(--c-secondary)"
              />

              <DonutChart
                data={controller.dashboard.alertesParStatut}
                title="Alertes par statut"
                labelKey="statut"
                valueKey="count"
              />
            </section>

            {/* Pressoir Utilization */}
            {controller.dashboard.utilisationPressoirs.length > 0 && (
              <section className="dashboard-page__pressoirs">
                <h2 className="dashboard-page__section-title">Utilisation des pressoirs</h2>
                <div className="dashboard-page__pressoir-list">
                  {controller.dashboard.utilisationPressoirs.map((p, index) => {
                    const percentage = p.capaciteTotaleKg > 0
                      ? (p.kgRecus / p.capaciteTotaleKg) * 100
                      : 0;
                    
                    return (
                      <div
                        key={index}
                        className="dashboard-page__pressoir-item"
                        style={{ '--pct': `"${Math.round(percentage)}%"` }}
                      >
                        <div className="dashboard-page__pressoir-header">
                          <span className="dashboard-page__pressoir-name">{p.pressoirNom}</span>
                          <span className="dashboard-page__pressoir-value">
                            {p.kgRecus.toFixed(0)} / {p.capaciteTotaleKg.toFixed(0)} kg
                          </span>
                        </div>
                        <div className="dashboard-page__pressoir-bar">
                          <div
                            className="dashboard-page__pressoir-fill"
                            style={{
                              width: `${Math.min(percentage, 100)}%`,
                              // Over capacity: the overflowing share of the fill turns --c-danger
                              ...(percentage > 100 && {
                                background: `linear-gradient(var(--c-danger), var(--c-danger)) right / ${((percentage - 100) / percentage) * 100}% 100% no-repeat, var(--grad-olive)`,
                              }),
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Summary Counters */}
            <section className="dashboard-page__summary">
              <div className="dashboard-page__summary-card">
                <span className="dashboard-page__summary-label">Quantité totale récoltée</span>
                <span className="dashboard-page__summary-value">
                  {controller.dashboard.quantiteTotaleRecolteeKg.toFixed(0)} kg
                </span>
              </div>
              <div className="dashboard-page__summary-card">
                <span className="dashboard-page__summary-label">Vergers actifs</span>
                <span className="dashboard-page__summary-value">
                  {controller.dashboard.nbVergersActifs}
                </span>
              </div>
            </section>
          </>
        )}

        {controller.loading && (
          <div className="dashboard-page__loading">
            <div className="dashboard-page__spinner" />
            <p>Chargement des données...</p>
          </div>
        )}
      </main>
    </div>
  );
}
