import React, { useCallback, useState } from 'react';

import { useRessourcesController } from '../../controllers/useRessourcesController.js';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import RessourceForm from '../components/ressources/RessourceForm.jsx';
import '../../styles/boards.css';
import RessourceTable from '../components/ressources/RessourceTable.jsx';

const TITLES = {
  ouvriers: { add: 'Ajouter un ouvrier', edit: "Modifier l'ouvrier", name: (r) => r.nom },
  tracteurs: { add: 'Ajouter un tracteur', edit: 'Modifier le tracteur', name: (r) => r.immatriculation },
  bennes: { add: 'Ajouter une benne', edit: 'Modifier la benne', name: (r) => r.code },
};

// Defined at module level so the tab contents are not remounted on every render.
function TabContent({ type, rows, loading, onAdd, onEdit, onToggle }) {
  return (
    <div className="stack">
      <div>
        <Button onClick={() => onAdd(type)}>Ajouter</Button>
      </div>
      <RessourceTable type={type} rows={rows} loading={loading} onEdit={(r) => onEdit(type, r)} onToggle={(r) => onToggle(type, r)} />
    </div>
  );
}

export default function RessourcesPage() {
  const { data, loading, save, setDisponible } = useRessourcesController();
  const [form, setForm] = useState({ open: false, type: 'ouvriers', ressource: null });
  const [confirm, setConfirm] = useState(null); // { type, ressource }

  const openCreate = useCallback((type) => setForm({ open: true, type, ressource: null }), []);
  const openEdit = useCallback((type, ressource) => setForm({ open: true, type, ressource }), []);
  const closeForm = useCallback(() => setForm((f) => ({ ...f, open: false })), []);
  const askToggle = useCallback((type, ressource) => setConfirm({ type, ressource }), []);

  async function handleSave(values) {
    const result = await save(form.type, values, form.ressource?.id);
    if (result.ok) closeForm();
    return result;
  }

  async function handleConfirm() {
    const { type, ressource } = confirm;
    setConfirm(null);
    await setDisponible(type, ressource.id, !ressource.disponible);
  }

  const tab = (id, label) => ({
    id,
    label: `${label} (${data[id].length})`,
    content: (
      <TabContent type={id} rows={data[id]} loading={loading} onAdd={openCreate} onEdit={openEdit} onToggle={askToggle} />
    ),
  });

  const deactivating = confirm?.ressource.disponible;
  const confirmName = confirm ? TITLES[confirm.type].name(confirm.ressource) : '';

  return (
    <div className="stack">
      <PageHeader
        title="Ressources"
        subtitle="Gérez les ouvriers saisonniers, les tracteurs et les bennes. Les ressources ne sont jamais supprimées : elles sont désactivées."
      />

      <div className="res-tabs">
        <Tabs tabs={[tab('ouvriers', 'Ouvriers'), tab('tracteurs', 'Tracteurs'), tab('bennes', 'Bennes')]} />
      </div>

      <Modal
        open={form.open}
        onClose={closeForm}
        title={form.ressource ? TITLES[form.type].edit : TITLES[form.type].add}
      >
        {/* key: a fresh form (and state) for each open */}
        <RessourceForm
          key={`${form.type}-${form.ressource?.id || 'new'}`}
          type={form.type}
          ressource={form.ressource}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleConfirm}
        title={deactivating ? 'Désactiver la ressource' : 'Activer la ressource'}
        confirmLabel={deactivating ? 'Désactiver' : 'Activer'}
        confirmVariant={deactivating ? 'danger' : 'primary'}
      >
        {deactivating
          ? `Désactiver « ${confirmName} » ? Elle ne sera plus proposée pour les nouvelles tournées (état « Hors service » pour un tracteur ou une benne).`
          : `Réactiver « ${confirmName} » ? Elle redeviendra disponible (état « Bon » pour un tracteur ou une benne).`}
      </ConfirmDialog>
    </div>
  );
}
