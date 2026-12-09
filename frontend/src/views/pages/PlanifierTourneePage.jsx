import React from 'react';
import { Link } from 'react-router-dom';

import '../../styles/planning.css';
import { STEPS, usePlanificationController } from '../../controllers/usePlanificationController.js';
import { formatDate, formatKg } from '../../utils/format.js';
import { creneauLabel } from '../../models/Tournee.js';
import StepDemandes from '../components/tournees/StepDemandes.jsx';
import StepOrdre from '../components/tournees/StepOrdre.jsx';
import StepRecapitulatif from '../components/tournees/StepRecapitulatif.jsx';
import StepRessources from '../components/tournees/StepRessources.jsx';
import StepperHeader from '../components/tournees/StepperHeader.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';

export default function PlanifierTourneePage() {
  const c = usePlanificationController();

  if (c.created) {
    return (
      <div className="stack">
        <PageHeader title="Planifier une tournée" />
        <Alert variant="success" title="Tournée planifiée">
          La tournée du {formatDate(c.created.date)} ({creneauLabel(c.created.creneau)}) est créée :{' '}
          {c.created.nbVergers} verger{c.created.nbVergers > 1 ? 's' : ''}, {formatKg(c.created.volumeEstimeKg)}. Les
          agriculteurs concernés et le chef d’équipe ont été notifiés.
        </Alert>
        <div className="row">
          <Link to="/collecte/tournees" className="btn btn-primary" style={{ minHeight: '44px' }}>
            Voir les tournées
          </Link>
          <Button variant="ghost" onClick={c.recommencer} style={{ minHeight: '44px' }}>
            Planifier une autre tournée
          </Button>
        </div>
      </div>
    );
  }

  const lastStep = c.step === STEPS.length;

  return (
    <div className="stack">
      <PageHeader
        title="Planifier une tournée"
        subtitle="Choisissez les demandes validées, l’ordre de passage puis les ressources."
      />

      <StepperHeader steps={STEPS} current={c.step} onSelect={c.goTo} />

      {c.stepErrors.length > 0 && (
        <Alert variant="danger">
          <ul style={{ paddingLeft: 'var(--sp-5)' }}>
            {c.stepErrors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Alert>
      )}

      <section aria-label={STEPS[c.step - 1].label} className="stack">
        {c.step === 1 && (
          <StepDemandes
            recoltes={c.recoltes}
            loading={c.loading}
            selectedIds={c.selectedIds}
            volumeKg={c.selectedVolumeKg}
            onToggle={c.toggleRecolte}
            onToggleAll={c.toggleAll}
          />
        )}
        {c.step === 2 && (
          <StepOrdre
            items={c.orderedItems}
            avertissements={c.avertissements}
            loading={c.proposing}
            volumeKg={c.volumeKg}
            onMove={c.move}
          />
        )}
        {c.step === 3 && (
          <StepRessources
            date={c.date}
            creneau={c.creneau}
            dateValid={c.dateValid}
            dispo={c.dispo}
            loading={c.dispoLoading}
            choix={c.choix}
            avertissements={c.avertissements}
            volumeKg={c.volumeKg}
            capaciteBennesKg={c.capaciteBennesKg}
            pressoirChoisi={c.pressoirChoisi}
            onDate={c.setDate}
            onCreneau={c.setCreneau}
            onToggle={c.toggleResource}
            onChef={c.setChef}
            onPressoir={c.setPressoir}
          />
        )}
        {c.step === 4 && (
          <StepRecapitulatif
            items={c.orderedItems}
            date={c.date}
            creneau={c.creneau}
            dispo={c.dispo}
            choix={c.choix}
            volumeKg={c.volumeKg}
            capaciteBennesKg={c.capaciteBennesKg}
            pressoirChoisi={c.pressoirChoisi}
            error={c.error}
            onDate={c.essayerDate}
            onPressoir={c.essayerPressoir}
            onResources={c.back}
          />
        )}
      </section>

      <div className="row row-between plan-footer">
        <Button variant="ghost" onClick={c.back} disabled={c.step === 1 || c.busy} style={{ minHeight: '44px' }}>
          Retour
        </Button>
        {lastStep ? (
          <Button onClick={c.creer} loading={c.busy} style={{ minHeight: '44px' }}>
            Créer la tournée
          </Button>
        ) : (
          <Button onClick={c.next} loading={c.proposing} style={{ minHeight: '44px' }}>
            Suivant
          </Button>
        )}
      </div>
    </div>
  );
}
