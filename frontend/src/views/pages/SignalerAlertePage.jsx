import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';

import { Alerte } from '../../models/Alerte.js';
import { useSignalementAlerteController } from '../../controllers/useSignalementAlerteController.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import FormField from '../components/ui/FormField.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import LocationPicker from '../components/map/LocationPicker.jsx';
import ConfirmationAlerte from '../components/alertes/ConfirmationAlerte.jsx';

const MAX_DESC = 500;

function AlerteForm({ ctrl }) {
  const [values, setValues] = useState(() => new Alerte());
  const [geoError, setGeoError] = useState('');
  const [locating, setLocating] = useState(false);
  const { fieldErrors, setFieldErrors } = ctrl;

  // Pre-fill lat/lng when verger changes
  useEffect(() => {
    if (!values.vergerId) return;
    const verger = ctrl.vergers.find((v) => v.id === values.vergerId);
    if (verger && verger.hasPosition) {
      setValues((prev) => Object.assign(new Alerte(prev), { latitude: verger.latitude, longitude: verger.longitude }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.vergerId]);

  function set(name, value) {
    setValues((prev) => Object.assign(new Alerte(prev), { [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => { const { [name]: _, ...rest } = prev; return rest; });
    }
  }

  function handlePositionChange(lat, lng) {
    setValues((prev) => Object.assign(new Alerte(prev), { latitude: lat, longitude: lng }));
    if (fieldErrors.position) {
      setFieldErrors((prev) => { const { position: _, ...rest } = prev; return rest; });
    }
  }

  function locateMe() {
    if (!('geolocation' in navigator)) {
      setGeoError("La géolocalisation n'est pas disponible sur cet appareil. Cliquez sur la carte pour placer le point.");
      return;
    }
    setGeoError('');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        handlePositionChange(
          Math.round(pos.coords.latitude * 1e6) / 1e6,
          Math.round(pos.coords.longitude * 1e6) / 1e6
        );
      },
      (err) => {
        setLocating(false);
        const msgs = {
          1: "L'accès à votre position est refusé. Cliquez sur la carte pour placer le point manuellement.",
          2: 'Votre position est indisponible. Cliquez sur la carte pour placer le point manuellement.',
          3: 'La recherche de position a pris trop de temps. Cliquez sur la carte pour placer le point manuellement.',
        };
        setGeoError(msgs[err.code] || 'Impossible de déterminer votre position. Utilisez la carte.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (ctrl.submitting) return;
    const errors = Alerte.validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    await ctrl.signaler(values);
  }

  const descLen = (values.description || '').length;

  return (
    <Card className="form-card">
      <form onSubmit={handleSubmit} noValidate className="stack form-grid">
        {ctrl.generalError && <Alert variant="danger">{ctrl.generalError}</Alert>}

        {/* Verger */}
        <FormField label="Verger" required error={fieldErrors.vergerId}>
          <select
            className="select"
            value={values.vergerId}
            onChange={(e) => set('vergerId', e.target.value)}
          >
            <option value="">Choisir un verger…</option>
            {ctrl.vergers.map((v) => (
              <option key={v.id} value={v.id}>{v.nom}</option>
            ))}
          </select>
        </FormField>

        {/* Type */}
        <FormField label="Type d'alerte" required error={fieldErrors.typeCode}>
          <select
            className="select"
            value={values.typeCode}
            onChange={(e) => set('typeCode', e.target.value)}
          >
            <option value="">Choisir un type…</option>
            {ctrl.types.map((t) => (
              <option key={t.code} value={t.code}>{t.libelle}</option>
            ))}
          </select>
        </FormField>

        {/* Description */}
        <FormField
          className="form-wide"
          label="Description"
          required
          error={fieldErrors.description}
          hint={`${descLen} / ${MAX_DESC} caractères`}
        >
          <textarea
            className="textarea"
            rows={4}
            maxLength={MAX_DESC}
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </FormField>

        {/* Position */}
        <div className="field form-wide">
          <span style={{ fontWeight: 600 }}>
            Position <span aria-hidden="true" style={{ color: 'var(--c-danger, #B3402F)' }}>*</span>
          </span>
          <div style={{ display: 'flex', gap: 'var(--sp-2)', margin: 'var(--sp-2) 0' }}>
            <Button type="button" variant="secondary" size="sm" loading={locating} onClick={locateMe}>
              Utiliser ma position
            </Button>
          </div>
          {geoError && (
            <div aria-live="polite" style={{ marginBottom: 'var(--sp-2)' }}>
              <Alert variant="info">{geoError}</Alert>
            </div>
          )}
          <LocationPicker
            latitude={values.latitude}
            longitude={values.longitude}
            onChange={handlePositionChange}
          />
          {fieldErrors.position && (
            <span className="field-error" role="alert">{fieldErrors.position}</span>
          )}
        </div>

        <Button type="submit" className="form-wide" loading={ctrl.submitting} style={{ minHeight: '48px' }}>
          Signaler l'alerte
        </Button>
      </form>
    </Card>
  );
}

export default function SignalerAlertePage() {
  const ctrl = useSignalementAlerteController();

  let body;
  if (ctrl.loading) {
    body = (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  } else if (ctrl.confirmation) {
    body = <ConfirmationAlerte alerte={ctrl.confirmation} onAnother={ctrl.reset} />;
  } else if (ctrl.vergers.length === 0) {
    body = (
      <EmptyState icon={<FiMapPin />} message="Vous devez d'abord enregistrer un verger pour signaler une alerte.">
        <Link to="/vergers" className="btn btn-primary">Ajouter un verger</Link>
      </EmptyState>
    );
  } else {
    body = <AlerteForm key={ctrl.confirmation ? 'done' : 'form'} ctrl={ctrl} />;
  }

  return (
    <div className="stack">
      <PageHeader
        title="Signaler une alerte"
        subtitle="Informez le responsable de collecte d'un problème sur votre verger."
      />
      {body}
    </div>
  );
}
