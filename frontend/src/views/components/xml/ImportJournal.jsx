import React from 'react';

import { formatDateTime } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import DataTable from '../ui/DataTable.jsx';

/** Journal of the imports; a click on a row (or its button) shows the report. */
export default function ImportJournal({ journal, loading, onSelect }) {
  const columns = [
    { key: 'date', header: 'Date', render: (l) => formatDateTime(l.date) },
    { key: 'source', header: 'Source', render: (l) => <Badge code={l.source} /> },
    { key: 'origine', header: 'Origine', render: (l) => <Badge code={l.origine} /> },
    { key: 'fichier', header: 'Fichier', render: (l) => l.fichier || '—' },
    { key: 'statut', header: 'Statut', render: (l) => <Badge code={l.statut} /> },
    { key: 'crees', header: 'Créés' },
    { key: 'misAJour', header: 'Mis à jour' },
    { key: 'rejetes', header: 'Rejetés' },
    {
      key: 'actions',
      header: 'Rapport',
      render: (l) => (
        <Button
          size="sm"
          variant="secondary"
          style={{ minHeight: '44px' }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(l);
          }}
        >
          Voir
        </Button>
      ),
    },
  ];
  return <DataTable columns={columns} rows={journal} loading={loading} onRowClick={onSelect} emptyText="Aucun import pour le moment." />;
}
