import React, { useCallback, useState } from 'react';

import { useAuth } from '../../controllers/AuthController.jsx';
import { useComptesController } from '../../controllers/useComptesController.js';
import { ROLES } from '../../models/Compte.js';
import { formatDate } from '../../utils/format.js';
import { statusBadge } from '../../utils/statusVariants.js';
import '../../styles/backoffice.css';
import CompteForm from '../components/comptes/CompteForm.jsx';
import DroitsMatrix from '../components/comptes/DroitsMatrix.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const actionBtn = { minHeight: '44px', minWidth: '104px', justifyContent: 'center' };

function RoleOptions() {
  return ROLES.map((r) => (
    <option key={r} value={r}>
      {statusBadge(r).label}
    </option>
  ));
}

// Tab contents are module-level components: defining them inside the page would remount
// them (and drop input focus) on every render.
function PendingTab({ rows, loading, roleOf, onRoleChange, onAsk }) {
  const columns = [
    { key: 'fullName', header: 'Demandeur' },
    { key: 'email', header: 'E-mail' },
    { key: 'telephone', header: 'Téléphone' },
    { key: 'commune', header: 'Commune', render: (c) => c.commune || '—' },
    { key: 'dateCreation', header: 'Demande du', render: (c) => formatDate(c.dateCreation) },
    {
      key: 'role',
      header: 'Profil à attribuer',
      render: (c) => (
        <select
          className="select"
          aria-label={`Profil à attribuer à ${c.fullName}`}
          value={roleOf(c.id)}
          onChange={(e) => onRoleChange(c.id, e.target.value)}
          style={{ minWidth: '170px' }}
        >
          <RoleOptions />
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button size="sm" style={actionBtn} onClick={() => onAsk('valider', c)}>
            Valider
          </Button>
          <Button size="sm" variant="danger" style={actionBtn} onClick={() => onAsk('refuser', c)}>
            Refuser
          </Button>
        </div>
      ),
    },
  ];
  return (
    <DataTable columns={columns} rows={rows} loading={loading} emptyText="Aucune inscription en attente." />
  );
}

function AllTab({ rows, loading, filters, onFilter, currentUserId, onEdit, onAsk }) {
  const columns = [
    { key: 'fullName', header: 'Nom' },
    { key: 'email', header: 'E-mail' },
    { key: 'role', header: 'Profil', render: (c) => <Badge code={c.role} /> },
    { key: 'statut', header: 'Statut', render: (c) => <Badge code={c.statut} /> },
    { key: 'dateCreation', header: 'Créé le', render: (c) => formatDate(c.dateCreation) },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button size="sm" variant="secondary" style={actionBtn} onClick={() => onEdit(c)}>
            Modifier
          </Button>
          {c.statut === 'ACTIF' && (
            <Button
              size="sm"
              variant="danger"
              style={actionBtn}
              disabled={c.id === currentUserId}
              title={c.id === currentUserId ? 'Vous ne pouvez pas désactiver votre propre compte' : undefined}
              onClick={() => onAsk('desactiver', c)}
            >
              Désactiver
            </Button>
          )}
          {c.statut === 'DESACTIVE' && (
            <Button size="sm" variant="accent" style={actionBtn} onClick={() => onAsk('reactiver', c)}>
              Réactiver
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="stack">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'flex-end' }}>
        <div className="field" style={{ flex: '1 1 240px' }}>
          <label htmlFor="comptes-q">Rechercher</label>
          <input
            id="comptes-q"
            className="input"
            type="search"
            placeholder="Nom, prénom ou e-mail"
            value={filters.q}
            onChange={(e) => onFilter('q', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: '0 1 220px' }}>
          <label htmlFor="comptes-role">Profil</label>
          <select
            id="comptes-role"
            className="select"
            value={filters.role}
            onChange={(e) => onFilter('role', e.target.value)}
          >
            <option value="">Tous les profils</option>
            <RoleOptions />
          </select>
        </div>
        <div className="field" style={{ flex: '0 1 200px' }}>
          <label htmlFor="comptes-statut">Statut</label>
          <select
            id="comptes-statut"
            className="select"
            value={filters.statut}
            onChange={(e) => onFilter('statut', e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {['EN_ATTENTE', 'ACTIF', 'DESACTIVE', 'REFUSE'].map((s) => (
              <option key={s} value={s}>
                {statusBadge(s).label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p aria-live="polite" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>
        {loading ? 'Chargement…' : `${rows.length} compte${rows.length > 1 ? 's' : ''}`}
      </p>
      <DataTable columns={columns} rows={rows} loading={loading} emptyText="Aucun compte ne correspond à la recherche." />
    </div>
  );
}

const CONFIRM_TEXT = {
  valider: { title: "Valider l'inscription", label: 'Valider', variant: 'primary' },
  refuser: { title: "Refuser l'inscription", label: 'Refuser', variant: 'danger' },
  desactiver: { title: 'Désactiver le compte', label: 'Désactiver', variant: 'danger' },
  reactiver: { title: 'Réactiver le compte', label: 'Réactiver', variant: 'primary' },
};

export default function AdminComptesPage() {
  const { user } = useAuth();
  const ctrl = useComptesController();

  const [roleChoices, setRoleChoices] = useState({}); // pending row id → role
  const [confirm, setConfirm] = useState(null); // { type, compte }
  const [formState, setFormState] = useState({ open: false, compte: null });

  const roleOf = (id) => roleChoices[id] || 'AGRICULTEUR';
  const onRoleChange = useCallback((id, role) => setRoleChoices((m) => ({ ...m, [id]: role })), []);
  const ask = useCallback((type, compte) => setConfirm({ type, compte }), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);
  const closeForm = useCallback(() => setFormState({ open: false, compte: null }), []);

  function runConfirmed() {
    const { type, compte } = confirm;
    setConfirm(null);
    if (type === 'valider') ctrl.valider(compte, roleOf(compte.id));
    else ctrl[type](compte);
  }

  async function handleSave(values) {
    const result = await ctrl.saveCompte(values, formState.compte?.id);
    if (result.ok) closeForm();
    return result;
  }

  const confirmInfo = confirm ? CONFIRM_TEXT[confirm.type] : null;

  const tabs = [
    {
      id: 'attente',
      label: (
        <>
          Inscriptions en attente{' '}
          <Badge variant="accent">
            {ctrl.pending.length}
            <span style={{ position: 'absolute', left: '-9999px' }}> en attente</span>
          </Badge>
        </>
      ),
      content: (
        <PendingTab
          rows={ctrl.pending}
          loading={ctrl.pendingLoading}
          roleOf={roleOf}
          onRoleChange={onRoleChange}
          onAsk={ask}
        />
      ),
    },
    {
      id: 'tous',
      label: 'Tous les comptes',
      content: (
        <AllTab
          rows={ctrl.comptes}
          loading={ctrl.comptesLoading}
          filters={ctrl.filters}
          onFilter={ctrl.setFilter}
          currentUserId={user?.id}
          onEdit={(c) => setFormState({ open: true, compte: c })}
          onAsk={ask}
        />
      ),
    },
  ];

  return (
    <div className="stack-lg comptes-page">
      <PageHeader
        title="Gestion des comptes"
        subtitle="Validez les inscriptions, gérez les comptes et attribuez les profils."
        actions={
          <Button onClick={() => setFormState({ open: true, compte: null })}>Nouveau compte</Button>
        }
      />

      <Tabs tabs={tabs} />

      <Card>
        <details>
          <summary
            style={{ cursor: 'pointer', fontWeight: 700, minHeight: '44px', display: 'flex', alignItems: 'center' }}
          >
            Droits par profil
          </summary>
          <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', margin: 'var(--sp-2) 0 var(--sp-4)' }}>
            Modules que chaque profil peut ouvrir (lecture seule).
          </p>
          <DroitsMatrix />
        </details>
      </Card>

      <Modal
        open={formState.open}
        onClose={closeForm}
        title={formState.compte ? `Modifier ${formState.compte.fullName}` : 'Nouveau compte'}
      >
        <CompteForm compte={formState.compte} onSubmit={handleSave} onCancel={closeForm} />
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={closeConfirm}
        onConfirm={runConfirmed}
        title={confirmInfo?.title || ''}
        confirmLabel={confirmInfo?.label}
        confirmVariant={confirmInfo?.variant}
      >
        {confirm && (
          <p>
            {confirm.type === 'valider' &&
              `Valider l'inscription de ${confirm.compte.fullName} avec le profil « ${statusBadge(roleOf(confirm.compte.id)).label} » ? Le compte pourra se connecter immédiatement.`}
            {confirm.type === 'refuser' &&
              `Refuser l'inscription de ${confirm.compte.fullName} ? La personne ne pourra pas se connecter.`}
            {confirm.type === 'desactiver' &&
              `Désactiver le compte de ${confirm.compte.fullName} ? Ses sessions en cours seront fermées et il ne pourra plus se connecter.`}
            {confirm.type === 'reactiver' &&
              `Réactiver le compte de ${confirm.compte.fullName} ?`}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
