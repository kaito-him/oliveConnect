import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/logo.png';

import routes from '../../routes/routeRegistry.js';
import { useAuth } from '../../controllers/AuthController.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import NotificationBell from '../components/notifications/NotificationBell.jsx';

/**
 * Registry menu entries visible to a role, grouped by menu.group.
 * Entries inside a group are sorted by menu.order; groups by their first entry's order.
 * Groups without visible entries do not exist, so they are never rendered.
 * @returns {{ group: string, entries: object[] }[]}
 */
export function getMenuGroups(role) {
  const visible = routes.filter(
    (r) =>
      r.menu &&
      r.access !== 'public' &&
      (r.access !== 'roles' || (r.roles || []).includes(role))
  );
  const byGroup = new Map();
  visible.forEach((r) => {
    if (!byGroup.has(r.menu.group)) byGroup.set(r.menu.group, []);
    byGroup.get(r.menu.group).push(r);
  });
  return Array.from(byGroup, ([group, entries]) => ({
    group,
    entries: entries.sort((a, b) => a.menu.order - b.menu.order),
  })).sort(
    (a, b) => a.entries[0].menu.order - b.entries[0].menu.order || a.group.localeCompare(b.group, 'fr')
  );
}

const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">
    <path d="M3 6h16M3 11h16M3 16h16" stroke="var(--c-ink)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const iconBtnStyle = {
  background: 'none',
  border: '1px solid var(--c-border)',
  borderRadius: 'var(--radius)',
  minWidth: '44px',
  minHeight: '44px',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile
  const [collapsed, setCollapsed] = useState(false); // desktop
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Close the drawer on navigation.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  // Escape closes the drawer.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const groups = user ? getMenuGroups(user.role) : [];

  async function handleLogout() {
    setLoggingOut(true);
    setConfirmLogout(false);
    await logout();
  }

  const sidebarClass = ['app-sidebar', drawerOpen ? 'is-open' : '', collapsed ? 'is-collapsed' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className="app-shell">
      <a href="#contenu" className="skip-link">
        Aller au contenu principal
      </a>

      <header className="app-topbar">
        <button
          type="button"
          className="only-mobile"
          style={iconBtnStyle}
          aria-label={drawerOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={drawerOpen}
          aria-controls="app-sidebar"
          onClick={() => setDrawerOpen((o) => !o)}
        >
          <MenuIcon />
        </button>
        <button
          type="button"
          className="only-desktop"
          style={iconBtnStyle}
          aria-label={collapsed ? 'Afficher le menu latéral' : 'Masquer le menu latéral'}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          onClick={() => setCollapsed((c) => !c)}
        >
          <MenuIcon />
        </button>

        <Link to="/accueil" className="app-brand">
          <img src={logo} alt="OliveConnect" className="app-brand-logo" />
        </Link>

        <div className="app-topbar-user">
          {user && <NotificationBell />}
          {user && (
            <>
              <span className="app-user-name">{user.fullName}</span>
              <Badge code={user.role} />
            </>
          )}
          <Button
            variant="ghost"
            size="sm"
            loading={loggingOut}
            onClick={() => setConfirmLogout(true)}
            style={{ minHeight: '44px' }}
          >
            Déconnexion
          </Button>
        </div>
      </header>

      <div className="app-body">
        <aside id="app-sidebar" className={sidebarClass}>
          <nav aria-label="Menu principal">
            {groups.length === 0 ? (
              <p className="app-nav-empty">Aucun module disponible pour le moment.</p>
            ) : (
              groups.map(({ group, entries }) => (
                <div key={group} className="app-nav-section">
                  <h2 className="app-nav-group" id={`nav-${group}`}>
                    {group}
                  </h2>
                  <ul aria-labelledby={`nav-${group}`}>
                    {entries.map((r) => (
                      <li key={r.path}>
                        <NavLink to={r.path} className="app-nav-link">
                          {r.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </nav>
        </aside>
        <div
          className={`app-backdrop${drawerOpen ? ' is-open' : ''}`}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        <main id="contenu" tabIndex={-1} className="app-main">
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Se déconnecter"
        confirmLabel="Se déconnecter"
        confirmVariant="danger"
      >
        Voulez-vous vraiment vous déconnecter de votre session ?
      </ConfirmDialog>

      <style>{`
        .app-shell { min-height: 100dvh; display: flex; flex-direction: column; }
        .skip-link {
          position: absolute; left: var(--sp-2); top: -100px; z-index: 200;
          background: var(--c-accent); color: var(--c-ink); font-weight: 700;
          padding: var(--sp-3) var(--sp-4); border-radius: var(--radius); text-decoration: none;
        }
        .skip-link:focus { top: var(--sp-2); }

        .app-topbar {
          position: sticky; top: 0; z-index: 60; height: 64px; flex-shrink: 0;
          display: flex; align-items: center; gap: var(--sp-3); padding: 0 var(--sp-4);
          background: var(--c-surface); border-bottom: 1px solid var(--c-border);
        }
        .app-brand {
          text-decoration: none; min-height: 44px; display: flex; align-items: center;
        }
        .app-brand-logo {
          height: 36px; width: auto; display: block; object-fit: contain;
        }
        .app-topbar-user { margin-left: auto; display: flex; align-items: center; gap: var(--sp-3); }
        .app-user-name { display: none; font-weight: 600; font-size: var(--font-size-sm); }

        .app-body { flex: 1; display: flex; min-height: 0; }
        .app-main { flex: 1; min-width: 0; padding: var(--sp-6) var(--sp-4); }
        .app-main:focus { outline: none; }

        .app-sidebar {
          width: 260px; flex-shrink: 0; padding: var(--sp-4) var(--sp-3); overflow-y: auto;
          background: var(--c-surface); border-right: 1px solid var(--c-border);
          position: sticky; top: 64px; align-self: flex-start; height: calc(100dvh - 64px);
        }
        .app-sidebar.is-collapsed { display: none; }
        .app-nav-section + .app-nav-section { margin-top: var(--sp-5); }
        .app-nav-section ul { list-style: none; display: flex; flex-direction: column; gap: 2px; }
        .app-nav-group {
          font-size: var(--font-size-xs); font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.06em; color: #5a6a4e; padding: 0 var(--sp-3); margin-bottom: var(--sp-2);
        }
        .app-nav-empty { font-size: var(--font-size-sm); color: #5a6a4e; padding: var(--sp-2) var(--sp-3); }
        .app-nav-link {
          display: flex; align-items: center; min-height: 44px; padding: 0 var(--sp-3);
          border-radius: var(--radius); color: var(--c-ink); text-decoration: none;
          font-weight: 600; font-size: var(--font-size-sm);
        }
        .app-nav-link:hover { background: var(--c-bg); }
        .app-nav-link.active { background: var(--c-accent); box-shadow: inset 3px 0 0 var(--c-primary); }
        .app-nav-link.active:focus-visible { box-shadow: var(--focus-ring); }

        .app-backdrop { display: none; }
        .only-mobile { display: inline-flex; }
        .only-desktop { display: none; }

        @media (min-width: 900px) {
          .only-mobile { display: none; }
          .only-desktop { display: inline-flex; }
          .app-user-name { display: inline; }
          .app-main { padding: var(--sp-8); }
        }
        @media (max-width: 899px) {
          .app-sidebar {
            position: fixed; top: 64px; bottom: 0; left: 0; height: auto; z-index: 70;
            transform: translateX(-100%); visibility: hidden;
            transition: transform 200ms ease, visibility 200ms;
            box-shadow: var(--shadow-lg);
          }
          .app-sidebar.is-collapsed { display: block; }
          .app-sidebar.is-open { transform: none; visibility: visible; }
          .app-backdrop.is-open {
            display: block; position: fixed; inset: 64px 0 0 0; z-index: 65;
            background: rgba(31, 42, 24, 0.4);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .app-sidebar { transition: none; }
        }
      `}</style>
    </div>
  );
}
