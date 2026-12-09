import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';

import { useAuth } from '../../controllers/AuthController.jsx';
import { getMenuGroups } from '../layouts/AppLayout.jsx';
import Badge from '../components/ui/Badge.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';

export default function AppHomePage() {
  const { user } = useAuth();
  const groups = getMenuGroups(user.role);

  return (
    <div className="stack-lg">
      <PageHeader
        title={`Bonjour ${user.prenom}`}
        subtitle="Bienvenue sur OliveConnect. Voici les modules auxquels vous avez accès."
        actions={<Badge code={user.role} />}
      />

      {groups.length === 0 ? (
        <Card>
          <EmptyState icon={<FiMapPin />} message="Aucun module n'est encore disponible pour votre rôle." />
        </Card>
      ) : (
        groups.map(({ group, entries }) => (
          <section key={group} aria-labelledby={`home-${group}`} className="stack">
            <h2 id={`home-${group}`} style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--c-primary-deep)' }}>
              {group}
            </h2>
            <div className="grid-3">
              {entries.map((r) => (
                <Link
                  key={r.path}
                  to={r.path}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-start',
                    minHeight: '120px',
                    color: 'var(--c-ink)',
                    textDecoration: 'none',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    lineHeight: 'var(--line-height-tight)',
                  }}
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
