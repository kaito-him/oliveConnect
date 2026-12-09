import React, { useCallback, useState } from 'react';
import { FiMapPin } from 'react-icons/fi';

import { useVergersController } from '../../controllers/useVergersController.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import VergerForm from '../components/vergers/VergerForm.jsx';

const GRID = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--sp-4)' };
// Left edge colour of each card by statut; maturity level (1-4) for the dot scale.
const STATUT_EDGE = {
  A_RECOLTER: 'var(--c-accent-deep)',
  EN_COURS: 'var(--c-primary)',
  RECOLTE: 'var(--c-secondary)',
};
const MATURITE_LEVEL = { VERTE: 1, EN_MATURATION: 2, OPTIMALE: 3, AVANCEE: 4 };
const fmtNumber = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const fmtCoord = (n) => Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

function VergerCard({ verger, onEdit }) {
  return (
    <Card style={{ borderLeft: `4px solid ${STATUT_EDGE[verger.statut] || 'var(--c-border-strong)'}` }}>
      <div className="stack stack-sm">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--sp-2)', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>{verger.nom}</h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>Parcelle {verger.parcelle}</p>
          </div>
          <Badge code={verger.statut} />
        </div>
        <p>
          <strong>Variété :</strong> {verger.varieteNom || '—'}
        </p>
        <p>
          <strong>Superficie :</strong> {fmtNumber(verger.superficieHa)} ha
          {verger.nombreArbres !== '' && <> · {Number(verger.nombreArbres).toLocaleString('fr-FR')} arbres</>}
        </p>
        <p
          className={`maturity-row maturity-${MATURITE_LEVEL[verger.maturite] || 0}`}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}
        >
          <strong>Maturité :</strong> <Badge code={verger.maturite} />
        </p>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>
          Position : {fmtCoord(verger.latitude)}, {fmtCoord(verger.longitude)}
        </p>
        <div style={{ marginTop: 'var(--sp-2)' }}>
          <Button size="sm" variant="secondary" style={{ minHeight: '44px' }} onClick={() => onEdit(verger)}>
            Modifier
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function VergersPage() {
  const { vergers, varietes, loading, saveVerger } = useVergersController();
  const [formState, setFormState] = useState({ open: false, verger: null });

  const openCreate = useCallback(() => setFormState({ open: true, verger: null }), []);
  const openEdit = useCallback((verger) => setFormState({ open: true, verger }), []);
  const closeForm = useCallback(() => setFormState({ open: false, verger: null }), []);

  async function handleSave(values) {
    const result = await saveVerger(values, formState.verger?.id);
    if (result.ok) closeForm();
    return result;
  }

  return (
    <div className="stack">
      <PageHeader
        title="Mes vergers"
        subtitle="Gérez vos vergers et leur position géographique."
        actions={<Button className="btn-accent" onClick={openCreate}>Ajouter un verger</Button>}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
          <Spinner size="lg" />
        </div>
      ) : vergers.length === 0 ? (
        <EmptyState icon={<FiMapPin />} message="Vous n'avez pas encore de verger. Ajoutez le premier pour pouvoir déclarer vos récoltes.">
          <Button onClick={openCreate}>Ajouter mon premier verger</Button>
        </EmptyState>
      ) : (
        <div style={GRID}>
          {vergers.map((v) => (
            <VergerCard key={v.id} verger={v} onEdit={openEdit} />
          ))}
        </div>
      )}

      <Modal
        open={formState.open}
        onClose={closeForm}
        title={formState.verger ? 'Modifier le verger' : 'Ajouter un verger'}
      >
        <VergerForm verger={formState.verger} varietes={varietes} onSubmit={handleSave} onCancel={closeForm} />
      </Modal>
    </div>
  );
}
