import React from 'react';

import { formatKg } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import DataTable from '../ui/DataTable.jsx';
import '../../../styles/boards.css';

const actionBtn = { minHeight: '44px' };

const NAMES = {
  ouvriers: (r) => r.nom,
  tracteurs: (r) => r.immatriculation,
  bennes: (r) => r.code,
};

const EMPTY = {
  ouvriers: 'Aucun ouvrier saisonnier enregistré.',
  tracteurs: 'Aucun tracteur enregistré.',
  bennes: 'Aucune benne enregistrée.',
};

function disponibleBadge(r) {
  return r.disponible ? <Badge variant="success">Disponible</Badge> : <Badge variant="ghost">Indisponible</Badge>;
}

const withDot = (key) => (r) => (
  <>
    <span className={`res-dot${r.disponible ? '' : ' is-off'}`} aria-hidden="true" />
    {r[key]}
  </>
);

const COLUMNS = {
  ouvriers: [
    { key: 'nom', header: 'Nom', render: withDot('nom') },
    { key: 'telephone', header: 'Téléphone' },
  ],
  tracteurs: [{ key: 'immatriculation', header: 'Immatriculation', render: withDot('immatriculation') }, { key: 'etat', header: 'État', render: (r) => <Badge code={r.etat} /> }],
  bennes: [
    { key: 'code', header: 'Code', render: withDot('code') },
    { key: 'capaciteKg', header: 'Capacité', render: (r) => formatKg(r.capaciteKg) },
    { key: 'etat', header: 'État', render: (r) => <Badge code={r.etat} /> },
  ],
};

/**
 * @param {'ouvriers'|'tracteurs'|'bennes'} type
 * @param {object[]} rows
 * @param {(row) => void} onEdit
 * @param {(row) => void} onToggle  asks to activate / deactivate the row
 */
export default function RessourceTable({ type, rows, loading, onEdit, onToggle }) {
  const name = NAMES[type];
  const columns = [
    ...COLUMNS[type],
    { key: 'disponible', header: 'Disponibilité', render: disponibleBadge },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 'var(--sp-2)', flexWrap: 'wrap' }}>
          <Button size="sm" variant="secondary" style={actionBtn} onClick={() => onEdit(r)} aria-label={`Modifier ${name(r)}`}>
            Modifier
          </Button>
          <Button
            size="sm"
            variant={r.disponible ? 'danger' : 'primary'}
            style={actionBtn}
            onClick={() => onToggle(r)}
            aria-label={`${r.disponible ? 'Désactiver' : 'Activer'} ${name(r)}`}
          >
            {r.disponible ? 'Désactiver' : 'Activer'}
          </Button>
        </div>
      ),
    },
  ];
  return <DataTable columns={columns} rows={rows} loading={loading} emptyText={EMPTY[type]} />;
}
