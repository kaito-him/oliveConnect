import React from 'react';
import { FiCheck, FiMinus } from 'react-icons/fi';

import routes from '../../../routes/routeRegistry.js';
import { ROLES } from '../../../models/Compte.js';
import { statusBadge } from '../../../utils/statusVariants.js';
import EmptyState from '../ui/EmptyState.jsx';

/** Modules = registry entries shown in the app menu (menu != null) that need a login. */
function modules() {
  return routes
    .filter((r) => r.menu && r.access !== 'public')
    .sort(
      (a, b) =>
        a.menu.group.localeCompare(b.menu.group, 'fr') || a.menu.order - b.menu.order
    );
}

const canOpen = (entry, role) => entry.access === 'auth' || (entry.roles || []).includes(role);

/** Read-only matrix: which profile can open which module (derived from the route registry). */
export default function DroitsMatrix() {
  const rows = modules();
  if (rows.length === 0) return <EmptyState message="Aucun module n'est encore déclaré." />;

  return (
    <div className="table-wrapper">
      <table className="table">
        <caption style={{ position: 'absolute', left: '-9999px' }}>
          Modules accessibles par profil
        </caption>
        <thead>
          <tr>
            <th scope="col">Module</th>
            {ROLES.map((r) => (
              <th key={r} scope="col" style={{ textAlign: 'center' }}>
                {statusBadge(r).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((entry) => (
            <tr key={entry.path}>
              <th scope="row" style={{ whiteSpace: 'normal' }}>
                {entry.label}
                <span style={{ display: 'block', fontWeight: 400, color: '#5a6a4e', fontSize: 'var(--font-size-xs)' }}>
                  {entry.menu.group}
                </span>
              </th>
              {ROLES.map((r) => {
                const ok = canOpen(entry, r);
                return (
                  <td key={r} style={{ textAlign: 'center' }}>
                    <span
                      role="img"
                      aria-label={ok ? 'Accès autorisé' : 'Accès non autorisé'}
                      style={{ fontWeight: 800, color: ok ? 'var(--c-ink)' : '#9aa58c', display: 'inline-flex', alignItems: 'center' }}
                    >
                      {ok ? <FiCheck /> : <FiMinus />}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
