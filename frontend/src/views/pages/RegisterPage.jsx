import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useInscriptionController } from '../../controllers/useInscriptionController.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FormField from '../components/ui/FormField.jsx';

const STRENGTH_TEXT = {
  1: 'Force : faible. Utilisez au moins 8 caractères avec une lettre et un chiffre.',
  2: 'Force : moyenne. Ajoutez des majuscules, des symboles ou plus de caractères.',
  3: 'Force : forte.',
};

export default function RegisterPage() {
  const { values, errors, strength, formError, submitting, done, setField, onBlur, submit } =
    useInscriptionController();
  const confirmRef = useRef(null);

  // Move focus to the confirmation so screen-reader users hear it.
  useEffect(() => {
    if (done) confirmRef.current?.focus();
  }, [done]);

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setField(name, e.target.value),
    onBlur: () => onBlur(name),
  });

  return (
    <div
      style={{
        minHeight: 'calc(100dvh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--sp-12) var(--sp-4) var(--sp-16)',
        backgroundColor: 'var(--c-ink-deep)',
        backgroundImage: 'var(--texture-leaf), var(--grad-banner)',
        backgroundSize: '96px 96px, 100% 100%, 100% 100%',
        backgroundRepeat: 'repeat, no-repeat, no-repeat',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: 'var(--sp-10) var(--sp-8) var(--sp-8)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
          background: 'var(--c-surface)',
        }}
      >
        {done ? (
          <div className="stack" role="status">
            <h1
              ref={confirmRef}
              tabIndex={-1}
              style={{ fontSize: '2.25rem', fontWeight: 700, outline: 'none' }}
            >
              Demande envoyée
            </h1>
            <p>Votre demande a été envoyée. Elle sera examinée par l'administrateur.</p>
            <Link to="/connexion" className="btn btn-primary" style={{ alignSelf: 'flex-start', background: 'var(--grad-sun)', borderColor: 'var(--c-accent-deep)' }}>
              Aller à la connexion
            </Link>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 700, marginBottom: 'var(--sp-2)' }}>
              Demander mon inscription
            </h1>
            <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginBottom: '28px' }}>
              Les champs marqués d'une * sont obligatoires. Votre compte sera activé après validation par
              l'administrateur.
            </p>

            {formError && <Alert variant="danger">{formError}</Alert>}

            <form onSubmit={submit} noValidate className="stack" style={{ marginTop: formError ? 'var(--sp-4)' : 0 }}>
              <div className="grid-2">
                <FormField label="Nom" required error={errors.nom}>
                  <input className="input" type="text" autoComplete="family-name" {...bind('nom')} />
                </FormField>
                <FormField label="Prénom" required error={errors.prenom}>
                  <input className="input" type="text" autoComplete="given-name" {...bind('prenom')} />
                </FormField>
              </div>

              <FormField label="Adresse e-mail" required error={errors.email}>
                <input className="input" type="email" autoComplete="email" inputMode="email" {...bind('email')} />
              </FormField>

              <FormField
                label="Téléphone"
                required
                hint="Chiffres, espaces ou +, de 8 à 15 caractères."
                error={errors.telephone}
              >
                <input className="input" type="tel" autoComplete="tel" inputMode="tel" {...bind('telephone')} />
              </FormField>

              <FormField label="Commune" hint="Facultatif." error={errors.commune}>
                <input className="input" type="text" autoComplete="address-level2" {...bind('commune')} />
              </FormField>

              <FormField
                label="Mot de passe"
                required
                hint={STRENGTH_TEXT[strength.level] || '8 caractères minimum, avec au moins une lettre et un chiffre.'}
                error={errors.motDePasse}
              >
                <input className="input" type="password" autoComplete="new-password" {...bind('motDePasse')} />
              </FormField>

              <FormField label="Confirmer le mot de passe" required error={errors.confirmation}>
                <input className="input" type="password" autoComplete="new-password" {...bind('confirmation')} />
              </FormField>

              <div className="field">
                <label
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--sp-3)', minHeight: '44px', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={values.accepte}
                    onChange={(e) => setField('accepte', e.target.checked)}
                    onBlur={() => onBlur('accepte')}
                    aria-required="true"
                    aria-invalid={errors.accepte ? 'true' : undefined}
                    aria-describedby={errors.accepte ? 'accepte-error' : undefined}
                    style={{ width: '24px', height: '24px', marginTop: '2px', flexShrink: 0, accentColor: 'var(--c-primary)' }}
                  />
                  <span>
                    J'accepte les conditions d'adhésion
                    <span aria-hidden="true" style={{ color: 'var(--c-danger)', marginLeft: '2px' }}>*</span>
                  </span>
                </label>
                {errors.accepte && (
                  <span id="accepte-error" className="field-error" role="alert">
                    {errors.accepte}
                  </span>
                )}
              </div>

              <Button type="submit" loading={submitting} style={{ width: '100%', justifyContent: 'center', minHeight: '52px', background: 'var(--grad-sun)', borderColor: 'var(--c-accent-deep)' }}>
                {submitting ? 'Envoi en cours…' : 'Envoyer ma demande'}
              </Button>
            </form>

          </>
        )}
      </Card>

      {!done && (
        <p style={{ marginTop: 'var(--sp-6)', fontSize: 'var(--font-size-sm)', textAlign: 'center', color: 'var(--c-bg)' }}>
          Déjà un compte ?{' '}
          <Link
            to="/connexion"
            style={{ color: 'var(--c-bg)', fontWeight: 700, textDecorationColor: 'var(--c-accent)' }}
          >
            Se connecter
          </Link>
        </p>
      )}
    </div>
  );
}
