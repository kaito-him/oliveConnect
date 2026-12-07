import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiPackage } from 'react-icons/fi';
import homeImg from '../../assets/home.jpg';

/* ── Scroll-reveal hook ─────────────────────────────────────────────────────
   Watches every element that has data-reveal="true".
   On enter  → fade + slide in from below  (or above when scrolling up)
   On exit   → reverses so re-entry always animates correctly
   ────────────────────────────────────────────────────────────────────────── */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');

    // Initial hidden state
    els.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(40px)';
      el.style.transition = 'opacity 0.65s ease, transform 0.65s ease';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          } else {
            // Reset so it animates again on re-entry from either direction
            entry.target.style.opacity = '0';
            entry.target.style.transform = 'translateY(40px)';
          }
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

const VALUE_CARDS = [
  {
    icon: <FiMapPin />,
    title: 'Suivi des vergers',
    text: "Déclarez et suivez vos vergers en temps réel : maturité, état de récolte et alertes directement depuis votre téléphone.",
  },
  {
    icon: <FiCalendar />,
    title: 'Planification optimisée',
    text: "Les responsables de collecte organisent les tournées et affectent les ressources (ouvriers, tracteurs, bennes) en quelques clics.",
  },
  {
    icon: <FiPackage />,
    title: 'Connexion avec le pressoir',
    text: "Les réceptions sont enregistrées en temps réel : pesée, qualité, traçabilité du verger jusqu'à la cuve.",
  },
];

const STEPS = [
  { num: '1', title: 'Inscrivez-vous',      text: 'Créez votre compte et renseignez votre rôle dans la coopérative.' },
  { num: '2', title: 'Ajoutez vos vergers', text: 'Localisez vos parcelles, précisez la variété et la superficie.' },
  { num: '3', title: 'Déclarez une récolte',text: 'Signalez une récolte planifiée ou urgente selon la maturité.' },
  { num: '4', title: 'Suivez la tournée',   text: "Le responsable planifie, l'équipe exécute, le pressoir reçoit." },
];

export default function HomePage() {
  useScrollReveal();

  return (
    <div>
      {/* ── Hero ── */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--sp-20) var(--sp-4)',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Blurred background layer */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${homeImg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(2px)',
            transform: 'scale(1.02)',
          }}
          aria-hidden="true"
        />
        {/* Dark overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.35)',
          }}
          aria-hidden="true"
        />

        {/* Hero content — staggered reveal */}
        <div style={{ maxWidth: '860px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <h1
            data-reveal
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(2.8rem, 6vw, 4.5rem)',
              fontWeight: 800,
              color: '#E8D5A3',
              lineHeight: 'var(--line-height-tight)',
              marginBottom: 'var(--sp-4)',
              letterSpacing: '0.01em',
              textShadow: '0 2px 12px rgba(0,0,0,0.4)',
              transitionDelay: '0.1s',
            }}
          >
            La coopérative oliveconnect numérique
          </h1>
          <p
            data-reveal
            style={{
              fontSize: 'clamp(1.15rem, 2.2vw, 1.4rem)',
              color: '#ffffff',
              opacity: 0.9,
              maxWidth: '640px',
              margin: '0 auto var(--sp-8)',
              transitionDelay: '0.25s',
            }}
          >
            OliveConnect relie agriculteurs, responsables de collecte et pressoir dans une seule
            plateforme — de la déclaration de récolte jusqu'à la réception des olives.
          </p>
          <div
            data-reveal
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--sp-3)',
              justifyContent: 'center',
              transitionDelay: '0.4s',
            }}
          >
            <Link to="/inscription" className="btn btn-accent" style={{ fontSize: '1.15rem', padding: '0.85rem 2rem' }}>
              Créer un compte gratuit
            </Link>
            <Link to="/connexion" className="btn btn-ghost" style={{ backgroundColor: 'rgba(255,255,255,0.4)', fontSize: '1.15rem', padding: '0.85rem 2rem', color: '#000000' }}>
              Se connecter
            </Link>
          </div>
        </div>
      </section>

      {/* ── Value propositions ── */}
      <section
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: 'var(--sp-16) var(--sp-4)',
        }}
      >
        <h2
          data-reveal
          style={{
            textAlign: 'center',
            fontSize: 'var(--font-size-2xl)',
            fontWeight: 700,
            marginBottom: 'var(--sp-10)',
            color: 'var(--c-ink)',
          }}
        >
          Tout ce dont votre coopérative a besoin
        </h2>
        <div className="grid-3">
          {VALUE_CARDS.map((card, i) => (
            <div
              key={card.title}
              data-reveal
              className="card"
              style={{ textAlign: 'center', transitionDelay: `${i * 0.15}s` }}
            >
              <span
                style={{
                  fontSize: '2.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  marginBottom: 'var(--sp-4)',
                  lineHeight: 1,
                }}
                aria-hidden="true"
              >
                {card.icon}
              </span>
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  marginBottom: 'var(--sp-3)',
                  color: 'var(--c-ink)',
                }}
              >
                {card.title}
              </h3>
              <p style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                {card.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section
        style={{
          backgroundColor: 'var(--c-surface)',
          borderTop: '1px solid var(--c-border)',
          borderBottom: '1px solid var(--c-border)',
          padding: 'var(--sp-16) var(--sp-4)',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2
            data-reveal
            style={{
              textAlign: 'center',
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 700,
              marginBottom: 'var(--sp-10)',
              color: 'var(--c-ink)',
            }}
          >
            Comment ça fonctionne ?
          </h2>
          <ol
            style={{
              listStyle: 'none',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 'var(--sp-6)',
            }}
          >
            {STEPS.map((step, i) => (
              <li
                key={step.num}
                data-reveal
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  transitionDelay: `${i * 0.15}s`,
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--c-primary)',
                    color: 'var(--c-ink)',
                    fontWeight: 800,
                    fontSize: 'var(--font-size-xl)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 'var(--sp-4)',
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                >
                  {step.num}
                </div>
                <h3
                  style={{
                    fontSize: 'var(--font-size-base)',
                    fontWeight: 700,
                    marginBottom: 'var(--sp-2)',
                    color: 'var(--c-ink)',
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ color: '#5a6a4e', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── CTA bottom ── */}
      <section
        style={{
          backgroundColor: 'var(--c-bg)',
          padding: 'var(--sp-16) var(--sp-4)',
          textAlign: 'center',
        }}
      >
        <h2
          data-reveal
          style={{
            fontSize: 'var(--font-size-2xl)',
            fontWeight: 700,
            marginBottom: 'var(--sp-4)',
            color: 'var(--c-ink)',
          }}
        >
          Rejoignez la coopérative dès aujourd'hui
        </h2>
        <p
          data-reveal
          style={{
            color: '#5a6a4e',
            marginBottom: 'var(--sp-8)',
            fontSize: 'var(--font-size-base)',
            transitionDelay: '0.15s',
          }}
        >
          Inscription gratuite, validation par l'administrateur sous 24 h.
        </p>
        <Link
          to="/inscription"
          data-reveal
          className="btn btn-primary"
          style={{ transitionDelay: '0.3s' }}
        >
          Créer mon compte
        </Link>
      </section>
    </div>
  );
}
