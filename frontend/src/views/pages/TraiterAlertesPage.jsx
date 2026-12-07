import React, { useState } from 'react';

import { useTraitementAlertesController } from '../../controllers/useTraitementAlertesController.js';
import AlerteColumn from '../components/alertes/AlerteColumn.jsx';
import AlerteDetailPanel from '../components/alertes/AlerteDetailPanel.jsx';
import ActionModal from '../components/alertes/ActionModal.jsx';
import Alert from '../components/ui/Alert.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const TYPE_OPTIONS = [
  { value: '', label: 'Tous les types' },
  { value: 'MATURITE_OPTIMALE', label: 'Maturité optimale' },
  { value: 'PLUIE', label: 'Pluie' },
  { value: 'RAVAGEURS', label: 'Ravageurs' },
  { value: 'AUTRE', label: 'Autre' },
];

/**
 * Modal action keys — which modal is open.
 * null | 'cloturer' | 'rejeter' | 'transformer'
 */

export default function TraiterAlertesPage() {
  const ctrl = useTraitementAlertesController();
  const [modal, setModal] = useState(null);

  const { alertes } = ctrl;

  const nouvelles = alertes.filter((a) => a.statut === 'NOUVELLE');
  const enCours = alertes.filter((a) => a.statut === 'EN_COURS_DE_TRAITEMENT');
  const cloturees = alertes.filter((a) => a.statut === 'TRAITEE' || a.statut === 'REJETEE');

  function openModal(key) { setModal(key); }
  function closeModal() { setModal(null); }

  async function handleModalSubmit(value) {
    const id = ctrl.selected?.id;
    if (!id) return;
    let ok = false;
    if (modal === 'cloturer') ok = await ctrl.cloturer(id, value);
    else if (modal === 'rejeter') ok = await ctrl.rejeter(id, value);
    else if (modal === 'transformer') ok = await ctrl.transformer(id, value);
    if (ok) closeModal();
  }

  const modalConfig = {
    cloturer: {
      title: "Clôturer l'alerte",
      fieldLabel: 'Commentaire de clôture',
      fieldType: 'text',
      confirmLabel: "Clôturer l'alerte",
      confirmVariant: 'primary',
    },
    rejeter: {
      title: "Rejeter l'alerte",
      fieldLabel: 'Motif du rejet',
      fieldType: 'text',
      confirmLabel: "Rejeter l'alerte",
      confirmVariant: 'danger',
    },
    transformer: {
      title: 'Transformer en collecte urgente',
      fieldLabel: 'Quantité estimée (kg)',
      fieldType: 'number',
      confirmLabel: 'Créer la récolte urgente',
      confirmVariant: 'primary',
    },
  };

  const currentModalCfg = modal ? modalConfig[modal] : null;

  return (
    <div className="stack">
      <PageHeader
        title="Alertes"
        subtitle="Traitez les alertes signalées par les agriculteurs."
      />

      {ctrl.error && <Alert variant="danger">{ctrl.error}</Alert>}

      {/* Type filter */}
      <div style={{ maxWidth: '240px' }}>
        <label htmlFor="type-filter" style={{ display: 'block', marginBottom: 'var(--sp-1)', fontWeight: 600 }}>
          Type
        </label>
        <select
          id="type-filter"
          className="select"
          value={ctrl.typeFilter}
          onChange={(e) => ctrl.setTypeFilter(e.target.value)}
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {ctrl.loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
          <Spinner size="lg" />
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 'var(--sp-4)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <AlerteColumn
            title="Nouvelles"
            alertes={nouvelles}
            selected={ctrl.selected}
            onSelect={ctrl.selectAlerte}
          />
          <AlerteColumn
            title="En cours de traitement"
            alertes={enCours}
            selected={ctrl.selected}
            onSelect={ctrl.selectAlerte}
          />
          <AlerteColumn
            title="Clôturées & rejetées"
            alertes={cloturees}
            selected={ctrl.selected}
            onSelect={ctrl.selectAlerte}
          />
        </div>
      )}

      {ctrl.selected && !modal && (
        <AlerteDetailPanel
          alerte={ctrl.selected}
          busy={ctrl.busy}
          actionError={ctrl.actionError}
          onClose={ctrl.closePanel}
          onPrendreEnCharge={() => ctrl.prendreEnCharge(ctrl.selected.id)}
          onCloturer={() => openModal('cloturer')}
          onRejeter={() => openModal('rejeter')}
          onTransformer={() => openModal('transformer')}
        />
      )}

      {modal && currentModalCfg && (
        <ActionModal
          open={!!modal}
          title={currentModalCfg.title}
          fieldLabel={currentModalCfg.fieldLabel}
          fieldType={currentModalCfg.fieldType}
          confirmLabel={currentModalCfg.confirmLabel}
          confirmVariant={currentModalCfg.confirmVariant}
          busy={ctrl.busy}
          error={ctrl.actionError}
          onSubmit={handleModalSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
