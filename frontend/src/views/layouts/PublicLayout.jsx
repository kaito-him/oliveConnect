import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthController.jsx';

const OliveLeafIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="28"
    height="28"
    viewBox="0 0 28 28"
    aria-hidden="true"
    focusable="false"
  >
    <ellipse
      cx="14"
      cy="14"
      rx="6"
      ry="11"
      fill="var(--c-primary)"
      transform="rotate(-30 14 14)"
    />
    <ellipse
      cx="14"
      cy="14"
      rx="3"
      ry="8"
      fill="var(--c-secondary)"
      transform="rotate(-30 14 14)"
    />
    <line
      x1="14"
      y1="4"
      x2="14"
      y2="24"
      stroke="var(--c-ink)"
      strokeWidth="1"
      transform="rotate(-30 14 14)"
      opacity="0.3"
    />
  </svg>
);

const NAV_LINKS = [
  { to: '/',             label: 'Accueil'       },
  { to: '/carte',        label: 'Carte'         },
  { to: '/informations', label: 'Informations'  },
  { to: '/aide',         label: 'Aide'          },
];

export default function PublicLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const accountLink = user
    ? { to: '/accueil', label: 'Mon espace' }
    : { to: '/connexion', label: 'Connexion' };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {/* ── Header ── */}
      <header
        style={{
          backgroundColor: 'var(--c-surface)',
          borderBottom: '1px solid var(--c-border)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 var(--sp-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '64px',
          }}
        >
          {/* Logo */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--sp-2)',
              textDecoration: 'none',
              color: 'var(--c-ink)',
            }}
          >
            <OliveLeafIcon />
            <span
              style={{
                fontWeight: 800,
                fontSize: 'var(--font-size-xl)',
                letterSpacing: '-0.02em',
                color: 'var(--c-ink)',
              }}
            >
              OliveConnect
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Navigation principale" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-1)' }} className="desktop-nav">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                style={({ isActive }) => ({
                  padding: 'var(--sp-2) var(--sp-3)',
                  borderRadius: 'var(--radius)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: 'var(--font-size-sm)',
                  color: isActive ? 'var(--c-primary)' : 'var(--c-ink)',
                  backgroundColor: isActive ? 'var(--c-bg)' : 'transparent',
                  minHeight: '44px',
                  display: 'flex',
                  alignItems: 'center',
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA buttons */}
          <div style={{ display: 'flex', gap: 'var(--sp-2)' }} className="desktop-cta">
            <Link to={accountLink.to} className="btn btn-ghost btn-sm">
              {accountLink.label}
            </Link>
            <Link to="/inscription" className="btn btn-primary btn-sm">
              S'inscrire
            </Link>
          </div>

          {/* Hamburger */}
          <button
            className="hamburger-btn"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
            style={{
              background: 'none',
              border: '1px solid var(--c-border)',
              borderRadius: 'var(--radius)',
              padding: 'var(--sp-2)',
              minWidth: '44px',
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              flexDirection: 'column',
            }}
          >
            <span
              style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: 'var(--c-ink)',
                borderRadius: '1px',
                transform: menuOpen ? 'translateY(6px) rotate(45deg)' : 'none',
                transition: 'transform 200ms',
              }}
            />
            <span
              style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: 'var(--c-ink)',
                borderRadius: '1px',
                opacity: menuOpen ? 0 : 1,
                transition: 'opacity 200ms',
              }}
            />
            <span
              style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: 'var(--c-ink)',
                borderRadius: '1px',
                transform: menuOpen ? 'translateY(-6px) rotate(-45deg)' : 'none',
                transition: 'transform 200ms',
              }}
            />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            id="mobile-menu"
            style={{
              backgroundColor: 'var(--c-surface)',
              borderTop: '1px solid var(--c-border)',
              padding: 'var(--sp-4)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--sp-2)',
            }}
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={closeMenu}
                style={({ isActive }) => ({
                  padding: 'var(--sp-3) var(--sp-4)',
                  borderRadius: 'var(--radius)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  color: isActive ? 'var(--c-primary)' : 'var(--c-ink)',
                  backgroundColor: isActive ? 'var(--c-bg)' : 'transparent',
                })}
              >
                {link.label}
              </NavLink>
            ))}
            <hr style={{ borderColor: 'var(--c-border)', margin: 'var(--sp-2) 0' }} />
            <Link
              to={accountLink.to}
              className="btn btn-ghost"
              onClick={closeMenu}
              style={{ justifyContent: 'center' }}
            >
              {accountLink.label}
            </Link>
            <Link
              to="/inscription"
              className="btn btn-primary"
              onClick={closeMenu}
              style={{ justifyContent: 'center' }}
            >
              S'inscrire
            </Link>
          </div>
        )}
      </header>

      {/* ── Main content ── */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* ── Footer ── */}
      <footer
        style={{
          backgroundColor: 'var(--c-ink)',
          color: 'var(--c-bg)',
          padding: 'var(--sp-10) var(--sp-4)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 'var(--sp-8)',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--sp-2)',
                marginBottom: 'var(--sp-3)',
              }}
            >
              <OliveLeafIcon />
              <span style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)' }}>
                OliveConnect
              </span>
            </div>
            <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.75, maxWidth: '280px' }}>
              La plateforme coopérative de gestion des récoltes d'olives.
            </p>
          </div>

          <div>
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-3)', fontSize: 'var(--font-size-sm)' }}>
              Navigation
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    style={{
                      color: 'var(--c-bg)',
                      opacity: 0.8,
                      textDecoration: 'none',
                      fontSize: 'var(--font-size-sm)',
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-3)', fontSize: 'var(--font-size-sm)' }}>
              Compte
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
              <li>
                <Link
                  to={accountLink.to}
                  style={{ color: 'var(--c-bg)', opacity: 0.8, textDecoration: 'none', fontSize: 'var(--font-size-sm)' }}
                >
                  {accountLink.label}
                </Link>
              </li>
              <li>
                <Link
                  to="/inscription"
                  style={{ color: 'var(--c-bg)', opacity: 0.8, textDecoration: 'none', fontSize: 'var(--font-size-sm)' }}
                >
                  S'inscrire
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            maxWidth: '1200px',
            margin: 'var(--sp-8) auto 0',
            borderTop: '1px solid rgba(251,249,202,0.15)',
            paddingTop: 'var(--sp-6)',
            fontSize: 'var(--font-size-xs)',
            opacity: 0.6,
            textAlign: 'center',
          }}
        >
          © {new Date().getFullYear()} OliveConnect. Tous droits réservés.
        </div>
      </footer>

      {/* ── Responsive overrides ── */}
      <style>{`
        .desktop-nav { display: none; }
        .desktop-cta { display: none; }
        .hamburger-btn { display: flex; }

        @media (min-width: 768px) {
          .desktop-nav { display: flex; }
          .desktop-cta { display: flex; }
          .hamburger-btn { display: none; }
        }
      `}</style>
    </div>
  );
}
