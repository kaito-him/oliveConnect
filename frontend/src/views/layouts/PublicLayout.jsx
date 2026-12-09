import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthController.jsx';

import logoImg from '../../assets/logo.png';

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
          backgroundColor: 'var(--c-ink-deep)',
          borderBottom: '1px solid rgb(251 249 202 / 0.12)',
          boxShadow: '0 4px 18px -10px rgb(22 30 17 / 0.6)',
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
              color: 'var(--c-bg)',
            }}
          >
            <img src={logoImg} alt="OliveConnect logo" style={{ height: '40px', width: 'auto' }} />
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 700,
                fontSize: '1.375rem',
                letterSpacing: '-0.02em',
                color: 'var(--c-bg)',
              }}
            >
              OliveConnect
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Navigation principale" style={{ alignItems: 'center', gap: 'var(--sp-1)' }} className="desktop-nav">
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
                  color: isActive ? 'var(--c-bg)' : 'rgb(251 249 202 / 0.78)',
                  backgroundColor: 'transparent',
                  /* 3px accent bar drawn as a background so the focus ring (box-shadow) still shows */
                  backgroundImage: isActive ? 'linear-gradient(var(--c-accent), var(--c-accent))' : 'none',
                  backgroundSize: '100% 3px',
                  backgroundPosition: 'bottom',
                  backgroundRepeat: 'no-repeat',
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
          <div style={{ gap: 'var(--sp-2)' }} className="desktop-cta">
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
              border: '1px solid rgb(251 249 202 / 0.4)',
              borderRadius: 'var(--radius)',
              padding: 'var(--sp-2)',
              minWidth: '44px',
              minHeight: '44px',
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
                backgroundColor: 'var(--c-bg)',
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
                backgroundColor: 'var(--c-bg)',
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
                backgroundColor: 'var(--c-bg)',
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
              backgroundColor: 'var(--c-primary-night)',
              borderTop: '1px solid rgb(251 249 202 / 0.12)',
              boxShadow: 'var(--shadow-lg)',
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
                  color: isActive ? 'var(--c-bg)' : 'rgb(251 249 202 / 0.78)',
                  backgroundColor: isActive ? 'rgb(251 249 202 / 0.08)' : 'transparent',
                  backgroundImage: isActive ? 'linear-gradient(var(--c-accent), var(--c-accent))' : 'none',
                  backgroundSize: '3px 100%',
                  backgroundPosition: 'left',
                  backgroundRepeat: 'no-repeat',
                })}
              >
                {link.label}
              </NavLink>
            ))}
            <hr style={{ borderColor: 'rgb(251 249 202 / 0.15)', margin: 'var(--sp-2) 0' }} />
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
          background: 'var(--grad-grove)',
          borderTop: '4px solid var(--c-primary)',
          color: 'var(--c-bg)',
          padding: 'var(--sp-12) var(--sp-4) var(--sp-10)',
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
              <img src={logoImg} alt="OliveConnect logo" style={{ height: '36px', width: 'auto' }} />
              <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.375rem', letterSpacing: '-0.02em' }}>
                OliveConnect
              </span>
            </div>
            <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.75, maxWidth: '280px' }}>
              La plateforme coopérative de gestion des récoltes d'olives.
            </p>
          </div>

          <div>
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-3)', fontSize: 'var(--font-size-sm)', color: 'var(--c-secondary)' }}>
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
            <p style={{ fontWeight: 700, marginBottom: 'var(--sp-3)', fontSize: 'var(--font-size-sm)', color: 'var(--c-secondary)' }}>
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
            opacity: 0.7,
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

        /* ── Header (dark bar) ── */
        .desktop-nav a:not([aria-current="page"]):hover,
        #mobile-menu a:not([aria-current="page"]):not(.btn):hover { color: var(--c-bg) !important; }
        .hamburger-btn:hover { background-color: rgb(251 249 202 / 0.12) !important; }

        /* "S'inscrire" = accent press button, "Connexion" = cream-outline ghost */
        .desktop-cta .btn-primary,
        #mobile-menu .btn-primary {
          background: var(--grad-sun);
          border-color: var(--c-accent-deep);
          color: var(--c-ink);
          box-shadow: 0 3px 0 var(--c-accent-deep);
        }
        .desktop-cta .btn-primary:hover:not(:disabled),
        #mobile-menu .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 0 var(--c-accent-deep); }
        .desktop-cta .btn-primary:active:not(:disabled),
        #mobile-menu .btn-primary:active:not(:disabled) { box-shadow: none; }
        .desktop-cta .btn-ghost,
        #mobile-menu .btn-ghost { color: var(--c-bg); border-color: var(--c-bg); }
        .desktop-cta .btn-ghost:hover:not(:disabled),
        #mobile-menu .btn-ghost:hover:not(:disabled) {
          background-color: var(--c-bg);
          border-color: var(--c-bg);
          color: var(--c-ink);
        }
        .desktop-cta .btn-ghost:active:not(:disabled),
        #mobile-menu .btn-ghost:active:not(:disabled) {
          background-color: var(--c-accent-soft);
          color: var(--c-ink);
        }

        /* ── Page sections (Accueil, Informations, Aide) ──
           The pages keep their inline styles; the parts that inline styles cannot
           express (pseudo-elements, hover, media queries) live here. */

        /* Home hero (the only hero that stacks background layers): big leaf behind the title */
        main section:has(> div[aria-hidden="true"]) > div:last-child::before {
          content: '';
          position: absolute;
          z-index: -1;
          left: -3rem;
          top: -5rem;
          width: clamp(260px, 42vw, 520px);
          aspect-ratio: 1;
          background: var(--c-accent);
          opacity: 0.12;
          border-radius: 0 100% 0 100%;
          transform: rotate(-12deg);
          pointer-events: none;
        }

        /* Ghost buttons on dark bands: cream outline, cream fill on hover */
        main section:has(> div[aria-hidden="true"]) .btn-ghost:hover:not(:disabled),
        main section[style*="grad-grove"] .btn-ghost:hover:not(:disabled) {
          background-color: var(--c-bg) !important;
          border-color: var(--c-bg) !important;
          color: var(--c-ink) !important;
        }

        /* Text links on dark bands stay readable on hover (the global a:hover is ink) */
        main section[style*="grad-grove"] a:not(.btn):hover { color: var(--c-bg); }

        /* Feature cards that carry a leaf icon tile: lift 6px on hover.
           !important is needed because the scroll-reveal hook writes inline transform/transition. */
        main .grid-3 > .card[data-reveal]:has(> span[aria-hidden="true"]):hover {
          transform: translateY(-6px) !important;
          box-shadow: var(--shadow-lg) !important;
          transition: transform 200ms cubic-bezier(0.2, 0, 0, 1), box-shadow 200ms cubic-bezier(0.2, 0, 0, 1) !important;
        }

        /* Steps: dashed connector between the four numerals (only when the row is 4 wide) */
        @media (min-width: 960px) {
          main ol[style*="list-style"] > li:not(:last-child)::after {
            content: '';
            position: absolute;
            top: 1.75rem;
            left: 3.5rem;
            right: calc(-1 * var(--sp-6) + 0.5rem);
            border-top: 2px dashed rgb(123 146 104 / 0.65);
            pointer-events: none;
          }
        }

        /* Aide: accordion rows with a leaf bullet; the open row is tinted */
        main button[aria-expanded] > span:first-child::before {
          content: '';
          display: inline-block;
          width: 0.7rem;
          height: 0.7rem;
          margin-right: 0.75rem;
          border-radius: 0 100% 0 100%;
          background: var(--c-primary);
          transform: translateY(1px);
        }
        main button[aria-expanded]:hover { background-color: var(--c-secondary-soft) !important; }
        main button[aria-expanded="true"] { background-color: var(--c-primary-soft) !important; }
      `}</style>
    </div>
  );
}
