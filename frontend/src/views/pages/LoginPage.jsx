import React, { useId, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '../../controllers/AuthController.jsx';
import { errorMessage } from '../../utils/errorMessages.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FormField from '../components/ui/FormField.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const WARNING_CODES = ['ACCOUNT_PENDING', 'TOO_MANY_ATTEMPTS'];

/** Only same-site absolute paths are accepted as return path. */
function safeReturnPath(from) {
  if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && !from.startsWith('/connexion')) {
    return from;
  }
  return '/accueil';
}

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const pwdId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null); // { code, message }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-16) 0' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  // Already signed in (or just signed in): go to the return path.
  if (user) return <Navigate to={safeReturnPath(location.state?.from)} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      // The redirect is handled by the `user` check above once the state is updated.
    } catch (err) {
      setError({ code: err?.code, message: errorMessage(err) });
      setSubmitting(false);
    }
  }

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
          maxWidth: '440px',
          padding: 'var(--sp-10) var(--sp-8) var(--sp-8)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
          background: 'var(--c-surface)',
        }}
      >
        <h1 style={{ fontSize: '2.25rem', fontWeight: 700, marginBottom: 'var(--sp-2)' }}>
          Connexion
        </h1>
        <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', marginBottom: '28px' }}>
          Accédez à votre espace OliveConnect.
        </p>

        {error && (
          <Alert
            variant={WARNING_CODES.includes(error.code) ? 'warning' : 'danger'}
            className="login-alert"
          >
            {error.message}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="stack" style={{ marginTop: error ? 'var(--sp-4)' : 0 }}>
          <FormField label="Adresse e-mail" required>
            <input
              className="input"
              type="email"
              name="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>

          <div className="field">
            <label htmlFor={pwdId}>
              Mot de passe
              <span aria-hidden="true" style={{ color: 'var(--c-danger)', marginLeft: '2px' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
              <input
                id={pwdId}
                className="input"
                style={{ flex: 1, minWidth: 0 }}
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                aria-required="true"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: '52px', minWidth: '96px' }}
                aria-pressed={showPassword}
                aria-controls={pwdId}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? 'Masquer' : 'Afficher'}
              </button>
            </div>
          </div>

          <Button type="submit" loading={submitting} style={{ width: '100%', justifyContent: 'center', minHeight: '52px', background: 'var(--grad-sun)', borderColor: 'var(--c-accent-deep)' }}>
            {submitting ? 'Connexion…' : 'Se connecter'}
          </Button>
        </form>

      </Card>

      <p style={{ marginTop: 'var(--sp-6)', fontSize: 'var(--font-size-sm)', textAlign: 'center', color: 'var(--c-bg)' }}>
        Pas encore de compte ?{' '}
        <Link
          to="/inscription"
          style={{ color: 'var(--c-bg)', fontWeight: 700, textDecorationColor: 'var(--c-accent)' }}
        >
          S'inscrire
        </Link>
      </p>
    </div>
  );
}
