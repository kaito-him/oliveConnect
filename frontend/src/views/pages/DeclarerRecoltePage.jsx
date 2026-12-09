import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';

import { useDeclarationRecolteController } from '../../controllers/useDeclarationRecolteController.js';
import { MOTIFS, Recolte, localTodayIso } from '../../models/Recolte.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import FormField from '../components/ui/FormField.jsx';
import HelpHint from '../components/ui/HelpHint.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ConfirmationRecolte from '../components/recoltes/ConfirmationRecolte.jsx';
import TypeRecolteToggle from '../components/recoltes/TypeRecolteToggle.jsx';

const withHint = (label, text) => (
  <>
    {label} <HelpHint text={text} />
  </>
);

function DeclarationForm({ ctrl }) {
  const [values, setValues] = useState(() => new Recolte({ vergerId: ctrl.initialVergerId }));
  const { fieldErrors, setFieldErrors } = ctrl;

  const verger = ctrl.vergers.find((v) => v.id === values.vergerId);

  const set = (name, value) => {
    setValues((v) => Object.assign(new Recolte(v), { [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const { [name]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };
  const bind = (name) => ({ name, value: values[name], onChange: (e) => set(name, e.target.value) });

  async function handleSubmit(e) {
    e.preventDefault();
    if (ctrl.submitting) return;
    const errors = Recolte.validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    await ctrl.declarer(values);
  }

  return (
    <Card className="form-card">
      <form onSubmit={handleSubmit} noValidate className="stack form-grid">
        {ctrl.conflictId !== null && (
          <Alert variant="warning">
            Une récolte est déjà active sur ce verger.{' '}
            {ctrl.conflictId && <Link to={`/suivi/recoltes/${encodeURIComponent(ctrl.conflictId)}`}>Voir cette récolte</Link>}
          </Alert>
        )}
        {ctrl.generalError && <Alert variant="danger">{ctrl.generalError}</Alert>}

        <FormField
          label={withHint('Verger', 'Le verger sur lequel vous souhaitez récolter. Une seule récolte active est possible par verger.')}
          required
          error={fieldErrors.vergerId}
        >
          <select className="select" {...bind('vergerId')}>
            <option value="">Choisir un verger…</option>
            {ctrl.vergers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nom}
              </option>
            ))}
          </select>
        </FormField>

        {verger && (
          <FormField label="Variété">
            <input className="input" type="text" readOnly value={verger.varieteNom || '—'} style={{ background: 'var(--c-bg)' }} />
          </FormField>
        )}

        <div className="field form-wide">
          <span style={{ fontWeight: 600 }}>
            Type de récolte{' '}
            <HelpHint text="Planifiée : vous choisissez une date. Urgente : à traiter en priorité (maturité avancée, pluie annoncée…)." />
          </span>
          <TypeRecolteToggle value={values.type} onChange={(t) => set('type', t)} />
        </div>

        {values.type === 'PLANIFIEE' ? (
          <FormField
            label={withHint('Date souhaitée', "La date à laquelle vous aimeriez que la récolte ait lieu (aujourd'hui ou plus tard).")}
            required
            error={fieldErrors.dateSouhaitee}
          >
            <input className="input" type="date" min={localTodayIso()} {...bind('dateSouhaitee')} />
          </FormField>
        ) : (
          <FormField
            label={withHint('Motif', "Pourquoi la récolte est urgente. Elle sera traitée en priorité par le responsable de collecte.")}
            required
            error={fieldErrors.motif}
          >
            <select className="select" {...bind('motif')}>
              <option value="">Choisir un motif…</option>
              {MOTIFS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField
          label={withHint('Quantité estimée (kg)', "Votre estimation du poids d'olives à récolter. Elle sert à planifier les bennes et la tournée.")}
          required
          error={fieldErrors.quantiteEstimeeKg}
        >
          <input className="input" type="text" inputMode="decimal" autoComplete="off" {...bind('quantiteEstimeeKg')} />
        </FormField>

        <FormField className="form-wide" label="Remarques" hint="Facultatif : accès, état du verger, etc.">
          <textarea className="textarea" rows={3} {...bind('remarques')} />
        </FormField>

        <Button type="submit" className="form-wide" loading={ctrl.submitting} style={{ minHeight: '48px' }}>
          Déclarer la récolte
        </Button>
      </form>
    </Card>
  );
}

export default function DeclarerRecoltePage() {
  const [params] = useSearchParams();
  const ctrl = useDeclarationRecolteController(params.get('vergerId') || '');

  let body;
  if (ctrl.loading) {
    body = (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  } else if (ctrl.confirmation) {
    body = <ConfirmationRecolte recolte={ctrl.confirmation} onAnother={ctrl.reset} />;
  } else if (ctrl.vergers.length === 0) {
    body = (
      <EmptyState icon={<FiMapPin />} message="Vous devez d'abord enregistrer un verger pour déclarer une récolte.">
        <Link to="/vergers" className="btn btn-primary">
          Ajouter un verger
        </Link>
      </EmptyState>
    );
  } else {
    // Remount on reset so the form starts empty again.
    body = <DeclarationForm key={ctrl.confirmation ? 'done' : 'form'} ctrl={ctrl} />;
  }

  return (
    <div className="stack">
      <PageHeader title="Déclarer une récolte" subtitle="Planifiez une récolte ou signalez une urgence en quelques secondes." />
      {body}
    </div>
  );
}
