import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';

import { useAuth } from '../../controllers/AuthController.jsx';
import Spinner from './ui/Spinner.jsx';

function ForbiddenPage() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: 'var(--sp-8) var(--sp-4)',
        textAlign: 'center',
        gap: 'var(--sp-4)',
      }}
    >
      <span style={{ fontSize: '4rem', lineHeight: 1, display: 'inline-flex', alignItems: 'center' }} aria-hidden="true"><FiLock /></span>
      <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--c-ink)' }}>
        Accès refusé
      </h1>
      <p style={{ color: 'var(--c-muted)', maxWidth: '380px', fontSize: 'var(--font-size-sm)' }}>
        Votre rôle ne vous permet pas d'accéder à cette page. Si vous pensez qu'il s'agit d'une
        erreur, contactez l'administrateur.
      </p>
      <Link to="/accueil" className="btn btn-primary">
        Retour à mon espace
      </Link>
    </div>
  );
}

/**
 * Protects a route according to its registry access level.
 * @param {'public'|'auth'|'roles'} access
 * @param {string[]} [roles]
 */
export default function RouteGuard({ access, roles = [], children }) {
  const { user, loading, hasRole } = useAuth();
  const location = useLocation();

  if (access === 'public') return children;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    const from = location.pathname + location.search;
    return <Navigate to="/connexion" replace state={{ from }} />;
  }

  if (access === 'roles' && !hasRole(...roles)) return <ForbiddenPage />;

  return children;
}
