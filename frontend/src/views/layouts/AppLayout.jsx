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
  background: 'transparent',
  border: '2px solid var(--c-bg)',
  borderRadius: 'var(--radius-full)',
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
          box-shadow: var(--shadow-lg);
        }
        .skip-link:focus { top: var(--sp-2); }

        .app-topbar {
          position: sticky; top: 0; z-index: 60; height: 64px; flex-shrink: 0;
          display: flex; align-items: center; gap: var(--sp-3); padding: 0 var(--sp-4);
          background: var(--c-ink-deep); color: var(--c-bg);
          border-bottom: 1px solid rgb(156 182 135 / 0.28);
          box-shadow: 0 8px 20px -12px rgb(0 0 0 / 0.55);
        }
        .app-topbar button.only-mobile, .app-topbar button.only-desktop { transition: background-color var(--transition), border-color var(--transition); }
        .app-topbar button.only-mobile:hover, .app-topbar button.only-desktop:hover { background: var(--c-primary-night) !important; border-color: var(--c-secondary) !important; }
        .app-topbar button.only-mobile svg path, .app-topbar button.only-desktop svg path { stroke: var(--c-bg); }
        .app-brand {
          font-family: var(--font-serif); font-weight: 700; font-size: 1.375rem; letter-spacing: -0.02em;
          font-variation-settings: 'opsz' 144, 'SOFT' 60;
          color: var(--c-bg); text-decoration: none; min-height: 44px; display: flex; align-items: center; gap: 10px;
        }
        .app-brand:hover { color: var(--c-accent); }
        .app-brand-logo {
          height: 36px; width: auto; display: block; object-fit: contain;
        }
        .app-topbar-user { margin-left: auto; display: flex; align-items: center; gap: var(--sp-3); }
        .app-user-name { display: none; font-weight: 600; font-size: var(--font-size-sm); color: var(--c-bg); }
        /* role badge: cream pill (status dot keeps its colour) */
        .app-topbar-user .badge { background: var(--c-bg); color: var(--c-ink); border-color: transparent; }
        /* notification bell: round ghost button with a cream outline */
        .app-topbar .bell-btn { background: transparent; border: 2px solid var(--c-bg); border-radius: var(--radius-full); transition: background-color var(--transition), border-color var(--transition); }
        .app-topbar .bell-btn:hover { background: var(--c-primary-night); border-color: var(--c-secondary); }
        .app-topbar .bell-btn svg path { stroke: var(--c-bg); }
        .app-topbar .bell-panel { color: var(--c-ink); }
        /* logout: ghost button, cream outline */
        .app-topbar .btn-ghost { color: var(--c-bg); border-color: var(--c-bg); }
        .app-topbar .btn-ghost:hover:not(:disabled) { background-color: var(--c-bg); border-color: var(--c-bg); color: var(--c-ink); }

        .app-body { flex: 1; display: flex; min-height: 0; }
        .app-main { flex: 1; min-width: 0; padding: var(--sp-6) var(--sp-4); }
        .app-main:focus { outline: none; }

        .app-sidebar {
          width: 272px; flex-shrink: 0; padding: var(--sp-5) var(--sp-3); overflow-y: auto;
          background-color: var(--c-ink-deep);
          background-image: var(--texture-leaf), var(--grad-grove);
          background-size: 96px 96px, 100% 100%;
          background-repeat: repeat, no-repeat;
          color: var(--c-bg);
          border-right: 1px solid rgb(0 0 0 / 0.3);
          position: sticky; top: 64px; align-self: flex-start; height: calc(100dvh - 64px);
          scrollbar-color: rgb(156 182 135 / 0.4) transparent;
        }
        .app-sidebar.is-collapsed { display: none; }
        .app-nav-section + .app-nav-section { margin-top: var(--sp-6); }
        .app-nav-section ul { list-style: none; display: flex; flex-direction: column; gap: 2px; }
        .app-nav-group {
          font-family: var(--font-serif); font-size: 1rem; font-weight: 600;
          font-variation-settings: 'opsz' 72, 'SOFT' 50;
          letter-spacing: 0; color: var(--c-secondary);
          padding: 0 var(--sp-3) var(--sp-2); margin-bottom: var(--sp-2);
          border-bottom: 1px solid rgb(156 182 135 / 0.3);
        }
        .app-nav-empty { font-size: var(--font-size-sm); color: var(--c-secondary); padding: var(--sp-2) var(--sp-3); }
        .app-nav-link {
          position: relative; display: flex; align-items: center; min-height: 48px; padding: 0 var(--sp-4);
          border-radius: var(--radius-full); color: var(--c-bg); text-decoration: none;
          font-weight: 500; font-size: var(--font-size-sm);
          border: 1px solid transparent;
          transition: background-color var(--transition), color var(--transition), transform var(--transition), border-color var(--transition);
        }
        .app-nav-link:hover { background: var(--c-primary-night); border-color: rgb(156 182 135 / 0.28); color: var(--c-bg); transform: translateX(2px); }
        .app-nav-link.active {
          background: var(--c-accent); color: var(--c-ink); font-weight: 700; border-color: transparent;
          box-shadow: inset 4px 0 0 var(--c-primary), 0 2px 10px -2px rgb(0 0 0 / 0.4);
        }
        .app-nav-link.active:hover { transform: none; color: var(--c-ink); background: var(--c-accent); }
        .app-nav-link:focus-visible { box-shadow: 0 0 0 3px var(--c-accent); }
        .app-nav-link.active:focus-visible { box-shadow: inset 4px 0 0 var(--c-primary), var(--focus-ring); }

        /* ── Home (AppHomePage): module tiles ── */
        section[aria-labelledby^="home-"] > h2::after {
          content: ''; display: block; width: 48px; height: 4px; margin-top: 10px;
          border-radius: var(--radius-full); background: var(--c-primary);
        }
        section[aria-labelledby^="home-"] a.card {
          gap: var(--sp-4);
        }
        /* leaf-shaped icon tile, top-left of each tile */
        section[aria-labelledby^="home-"] a.card::after {
          content: ''; order: -1; flex-shrink: 0; width: 48px; height: 48px;
          border-radius: 0 100% 0 100%;
          background:
            linear-gradient(45deg, transparent 46%, rgb(31 42 24 / 0.32) 47% 53%, transparent 54%),
            var(--grad-leaf);
          box-shadow: inset 0 0 0 1px rgb(31 42 24 / 0.16), inset -3px -3px 0 rgb(31 42 24 / 0.08);
          transition: transform var(--transition);
        }
        section[aria-labelledby^="home-"] a.card:hover { transform: translateY(-4px); }
        section[aria-labelledby^="home-"] a.card:hover::before {
          background: linear-gradient(var(--c-accent) 0 6px, transparent 6px);
        }
        section[aria-labelledby^="home-"] a.card:hover::after { transform: rotate(-8deg); }
        /* the larger section title + rule needs more room on the banner than the default */
        .app-main .page-header + section[aria-labelledby^="home-"] {
          margin-top: calc(-1 * (var(--banner-overlap) + 64px + var(--sp-4)));
        }
        .app-main .stack-lg > .page-header + section[aria-labelledby^="home-"] {
          margin-top: calc(-1 * (var(--banner-overlap) + 64px + var(--sp-8)));
        }
        .app-main .page-header:has(+ section[aria-labelledby^="home-"]) {
          padding-bottom: calc(var(--sp-16) + 72px);
        }

        .app-backdrop { display: none; }
        .only-mobile { display: inline-flex; }
        .only-desktop { display: none; }

        @media (min-width: 900px) {
          .only-mobile { display: none; }
          .only-desktop { display: inline-flex; }
          .app-user-name { display: inline; }
          .app-main { padding: var(--sp-8) var(--sp-10); }
        }
        @media (max-width: 899px) {
          .app-sidebar {
            position: fixed; top: 64px; bottom: 0; left: 0; height: auto; z-index: 70;
            transform: translateX(-100%); visibility: hidden;
            transition: transform 200ms ease, visibility 200ms;
            box-shadow: var(--shadow-xl);
          }
          .app-sidebar.is-collapsed { display: block; }
          .app-sidebar.is-open { transform: none; visibility: visible; }
          .app-backdrop.is-open {
            display: block; position: fixed; inset: 64px 0 0 0; z-index: 65;
            background: rgba(31, 42, 24, 0.5); backdrop-filter: blur(2px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .app-sidebar { transition: none; }
          .app-nav-link:hover { transform: none; }
          section[aria-labelledby^="home-"] a.card:hover,
          section[aria-labelledby^="home-"] a.card:hover::after { transform: none; }
        }
      `}</style>
    </div>
  );
}
