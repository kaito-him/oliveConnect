import React, { useEffect, useState } from 'react';

import { usePressoirCapaciteController } from '../../controllers/usePressoirCapaciteController.js';
import { Pressoir } from '../../models/Pressoir.js';
import { formatDate, formatKg } from '../../utils/format.js';
import CapaciteBars from '../components/pressoir/CapaciteBars.jsx';
import CapaciteOverrideForm from '../components/pressoir/CapaciteOverrideForm.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import FormField from '../components/ui/FormField.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

function DefautForm({ pressoir, onSave }) {
  const [value, setValue] = useState(String(pressoir.capaciteParDefautKg));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Follow the saved value when another pressoir is selected or the server answers.
  useEffect(() => {
    setValue(String(pressoir.capaciteParDefautKg));
    setError('');
  }, [pressoir.id, pressoir.capaciteParDefautKg]);

  async function handleSubmit(e) {
    e.preventDefault();
    const message = Pressoir.validateDefaut(value);
    setError(message);
    if (message || saving) return;
    setSaving(true);
    await onSave(value);
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="stack">
      <FormField label="Capacité journalière par défaut (kg)" required error={error}>
        <input
          className="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError('');
          }}
        />
      </FormField>
      <div>
        <Button type="submit" loading={saving}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

export default function CapacitePressoirPage() {
  const c = usePressoirCapaciteController();
  const p = c.selected;

  if (c.loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!p) {
    return (
      <div className="stack">
        <PageHeader title="Capacité de traitement" />
        <EmptyState message="Aucun pressoir n'est enregistré pour le moment." />
      </div>
    );
  }

  const overrideColumns = [
    { key: 'date', header: 'Date', render: (o) => formatDate(o.date) },
    { key: 'kg', header: 'Capacité', render: (o) => (o.kg === 0 ? 'Fermé (0 kg)' : formatKg(o.kg)) },
    {
      key: 'actions',
      header: 'Actions',
      render: (o) => (
        <Button
          size="sm"
          variant="secondary"
          style={{ minHeight: '44px' }}
          aria-label={`Retirer la capacité spécifique du ${formatDate(o.date)}`}
          onClick={() => c.removeOverride(o.date)}
        >
          Retirer
        </Button>
      ),
    },
  ];

  return (
    <div className="stack">
      <PageHeader
        title="Capacité de traitement"
        subtitle="Communiquez la capacité journalière du pressoir et ses exceptions (jours réduits ou fermés)."
      />

      {c.pressoirs.length > 1 && (
        <FormField label="Pressoir">
          <select className="select" value={c.selectedId} onChange={(e) => c.setSelectedId(e.target.value)}>
            {c.pressoirs.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nom}
              </option>
            ))}
          </select>
        </FormField>
      )}

      <div className="grid-2">
        <Card>
          <div className="stack">
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>{p.nom}</h2>
            <p>
              Capacité effective aujourd'hui : <strong>{formatKg(p.capaciteEffectiveAujourdhui)}</strong>
            </p>
            <DefautForm pressoir={p} onSave={c.saveDefaut} />
          </div>
        </Card>
        <Card>
          <div className="stack">
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Ajouter ou remplacer une capacité</h2>
            <CapaciteOverrideForm minDate={c.minDate} maxDate={c.maxDate} onSubmit={c.saveOverride} />
          </div>
        </Card>
      </div>

      <Card>
        <div className="stack">
          <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Capacités spécifiques</h2>
          <DataTable columns={overrideColumns} rows={p.capacites.map((o) => ({ ...o, id: o.date }))} emptyText="Aucune capacité spécifique : la capacité par défaut s'applique chaque jour." />
        </div>
      </Card>

      <Card>
        <div className="stack">
          <h2 style={{ fontSize: 'var(--font-size-lg)' }}>14 prochains jours</h2>
          <CapaciteBars jours={p.prochains14Jours} isOverride={(date) => p.isOverride(date)} />
        </div>
      </Card>
    </div>
  );
}
