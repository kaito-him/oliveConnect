import React from 'react';

import { useProfilController } from '../../controllers/useProfilController.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FormField from '../components/ui/FormField.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';

const STRENGTH_COLORS = ['', 'var(--c-danger)', 'var(--c-warning)', 'var(--c-primary)', 'var(--c-success, var(--c-primary))'];

export default function ProfilPage() {
  const {
    values,
    errors,
    strength,
    strengthText,
    formError,
    success,
    submitting,
    setField,
    onBlur,
    submit,
    user,
  } = useProfilController();

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setField(name, e.target.value),
    onBlur: () => onBlur(name),
  });

  return (
    <div className="stack">
      <PageHeader
        title="Mon profil"
        subtitle={`${user?.prenom} ${user?.nom} · ${user?.email}`}
      />

      <Card style={{ maxWidth: '600px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--sp-2)' }}>
          Modifier mon e-mail
        </h2>
        <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--sp-6)' }}>
          Laissez vide pour conserver votre adresse actuelle.
        </p>

        {success && (
          <Alert variant="success" style={{ marginBottom: 'var(--sp-4)' }}>
            Votre profil a été mis à jour.
          </Alert>
        )}
        {formError && (
          <Alert variant="danger" style={{ marginBottom: 'var(--sp-4)' }}>
            {formError}
          </Alert>
        )}

        <form onSubmit={submit} noValidate className="stack">
          {/* ── E-mail ──────────────────────────────────────── */}
          <FormField
            label="Nouvel e-mail"
            hint={`Adresse actuelle : ${user?.email}`}
            error={errors.email}
          >
            <input
              className="input"
              type="email"
              autoComplete="email"
              inputMode="email"
              {...bind('email')}
            />
          </FormField>

          {/* ── Separator ───────────────────────────────────── */}
          <hr style={{ border: 'none', borderTop: '1px solid var(--c-border)', margin: 'var(--sp-2) 0' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--sp-1)' }}>
            Changer le mot de passe
          </h2>
          <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--sp-2)' }}>
            Renseignez uniquement si vous souhaitez modifier votre mot de passe.
          </p>

          {/* ── Old password ────────────────────────────────── */}
          <FormField
            label="Mot de passe actuel"
            required={!!values.nouveauMotDePasse}
            error={errors.ancienMotDePasse}
          >
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              {...bind('ancienMotDePasse')}
            />
          </FormField>

          {/* ── New password ─────────────────────────────────── */}
          <FormField
            label="Nouveau mot de passe"
            hint="8 caractères minimum, avec au moins une lettre et un chiffre."
            error={errors.nouveauMotDePasse}
          >
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              {...bind('nouveauMotDePasse')}
            />
          </FormField>

          {/* Strength bar */}
          {values.nouveauMotDePasse && (
            <div aria-live="polite" style={{ marginTop: '-var(--sp-2)' }}>
              <div
                style={{
                  height: '6px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--c-border)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(strength / 4) * 100}%`,
                    background: STRENGTH_COLORS[strength] || 'var(--c-border)',
                    transition: 'width 0.25s ease, background 0.25s ease',
                    borderRadius: 'var(--radius-full)',
                  }}
                />
              </div>
              {strengthText && (
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)', marginTop: 'var(--sp-1)' }}>
                  {strengthText}
                </p>
              )}
            </div>
          )}

          {/* ── Confirm new password ─────────────────────────── */}
          <FormField
            label="Confirmer le nouveau mot de passe"
            required={!!values.nouveauMotDePasse}
            error={errors.confirmMotDePasse}
          >
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              {...bind('confirmMotDePasse')}
            />
          </FormField>

          {/* ── Submit ──────────────────────────────────────── */}
          <Button
            type="submit"
            loading={submitting}
            style={{ alignSelf: 'flex-start', minHeight: '52px', minWidth: '200px' }}
          >
            {submitting ? 'Enregistrement…' : 'Enregistrer les modifications'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
