import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiPackage, FiUsers, FiCalendar, FiBarChart2, FiBell } from 'react-icons/fi';

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    els.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(32px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          } else {
            entry.target.style.opacity = '0';
            entry.target.style.transform = 'translateY(32px)';
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

const FEATURES = [
  {
    icon: <FiMapPin />,
    title: 'Gestion des vergers',
    text: "Enregistrez chaque parcelle avec sa localisation GPS, sa variété d'olive et sa superficie. Suivez l'état de maturité saison après saison.",
  },
  {
    icon: <FiCalendar />,
    title: 'Planification des récoltes',
    text: "Déclarez une récolte dès qu'une parcelle est prête. Les responsables de collecte reçoivent la demande et organisent une tournée en quelques clics.",
  },
  {
    icon: <FiUsers />,
    title: 'Gestion des ressources',
    text: "Affectez ouvriers, tracteurs et bennes aux tournées selon les disponibilités. Évitez les conflits de planning grâce au calendrier intégré.",
  },
  {
    icon: <FiPackage />,
    title: 'Connexion avec le pressoir',
    text: "Enregistrez les réceptions en temps réel : pesée, qualité et lot. La traçabilité est assurée du verger jusqu'à la cuve d'huile.",
  },
  {
    icon: <FiBell />,
    title: 'Alertes et notifications',
    text: "Signalez une alerte météo, sanitaire ou technique sur une parcelle. Toutes les parties concernées sont notifiées instantanément.",
  },
  {
    icon: <FiBarChart2 />,
    title: 'Tableau de bord',
    text: "Visualisez les indicateurs clés de la saison : récoltes déclarées, tonnage collecté, taux d'occupation du pressoir et alertes en cours.",
  },
];

const ROLES = [
  {
    role: 'Agriculteur',
    color: '#5B8A3C',
    description:
      "Déclarez vos récoltes, suivez vos vergers sur la carte interactive et recevez des alertes adaptées à votre activité.",
  },
  {
    role: 'Responsable de collecte',
    color: '#B8860B',
    description:
      "Validez les demandes de récolte, planifiez les tournées et affectez les ressources logistiques.",
  },
  {
    role: 'Responsable logistique',
    color: '#1D6FA4',
    description:
      "Gérez le parc de ressources matérielles et humaines, consultez les tournées en cours.",
  },
  {
    role: 'Responsable pressoir',
    color: '#8B4513',
    description:
      "Mettez à jour la capacité de traitement quotidienne et enregistrez les réceptions d'olives.",
  },
  {
    role: 'Administrateur',
    color: 'var(--c-muted)',
    description:
      "Administrez les comptes utilisateurs, importez des données XML et consultez tous les modules de la plateforme.",
  },
];

export default function InformationsPage() {
  useScrollReveal();

  return (
    <div>
      {/* ── Hero ── */}
      <section
        style={{
          backgroundColor: 'var(--c-bg)',
          padding: 'var(--sp-20) var(--sp-4)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h1
            data-reveal
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 700,
              color: 'var(--c-ink)',
              marginBottom: 'var(--sp-4)',
              lineHeight: 'var(--line-height-tight)',
            }}
          >
            Qu'est-ce qu'OliveConnect ?
          </h1>
          <p
            data-reveal
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--c-muted)',
              lineHeight: 1.7,
              transitionDelay: '0.15s',
            }}
          >
            OliveConnect est une plateforme coopérative conçue pour simplifier et numériser
            l'ensemble de la filière oléicole — de la parcelle de l'agriculteur jusqu'au pressoir.
            Chaque acteur dispose d'un espace dédié, adapté à son rôle dans la chaîne de collecte.
          </p>
        </div>
      </section>

      {/* ── Features ── */}
      <section
        style={{
          backgroundColor: 'var(--c-surface)',
          borderTop: '1px solid var(--c-border)',
          borderBottom: '1px solid var(--c-border)',
          padding: 'var(--sp-20) max(var(--sp-4), calc((100% - 1100px) / 2))',
        }}
      >
        <h2
          data-reveal
          style={{
            textAlign: 'center',
            fontSize: 'var(--font-size-4xl)',
            fontWeight: 700,
            marginBottom: 'var(--sp-16)',
            color: 'var(--c-ink)',
          }}
        >
          Les fonctionnalités de la plateforme
        </h2>
        <div className="grid-3" style={{ rowGap: 'var(--sp-16)' }}>
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              data-reveal
              className="card"
              style={{ padding: 'var(--sp-12) var(--sp-6) var(--sp-8)', transitionDelay: `${i * 0.1}s` }}
            >
              <span
                style={{
                  fontSize: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 1,
                  flexShrink: 0,
                  width: '72px',
                  height: '72px',
                  borderRadius: '0 100% 0 100%',
                  background: 'var(--grad-leaf)',
                  boxShadow: '0 0 0 4px var(--c-surface), var(--shadow)',
                  margin: 'calc(-1 * (var(--sp-12) + 36px)) 0 var(--sp-5)',
                  lineHeight: 1,
                  color: 'var(--c-ink)',
                }}
                aria-hidden="true"
              >
                {f.icon}
              </span>
              <h3
                style={{
                  fontSize: 'var(--font-size-xl)',
                  fontWeight: 700,
                  marginBottom: 'var(--sp-2)',
                  color: 'var(--c-ink)',
                }}
              >
                {f.title}
              </h3>
              <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Roles ── */}
      <section
        style={{
          backgroundColor: 'var(--c-primary-soft)',
          padding: 'var(--sp-20) var(--sp-4)',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2
            data-reveal
            style={{
              textAlign: 'center',
              fontSize: 'var(--font-size-4xl)',
              fontWeight: 700,
              marginBottom: 'var(--sp-10)',
              color: 'var(--c-ink)',
            }}
          >
            Un espace pour chaque rôle
          </h2>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--sp-4)',
            }}
          >
            {ROLES.map((r, i) => (
              <div
                key={r.role}
                data-reveal
                style={{
                  display: 'flex',
                  gap: 'var(--sp-4)',
                  alignItems: 'flex-start',
                  padding: 'var(--sp-4)',
                  backgroundColor: 'var(--c-surface)',
                  borderRadius: 'var(--radius)',
                  borderLeft: `4px solid ${r.color}`,
                  transitionDelay: `${i * 0.08}s`,
                }}
              >
                <div>
                  <p
                    style={{
                      fontWeight: 700,
                      fontSize: 'var(--font-size-base)',
                      color: r.color,
                      marginBottom: 'var(--sp-1)',
                    }}
                  >
                    {r.role}
                  </p>
                  <p style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                    {r.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        style={{
          padding: 'var(--sp-20) var(--sp-4)',
          textAlign: 'center',
          backgroundColor: 'var(--c-ink-deep)',
          backgroundImage: 'var(--texture-leaf), var(--grad-grove)',
          backgroundSize: '96px 96px, 100% 100%',
          backgroundRepeat: 'repeat, no-repeat',
        }}
      >
        <h2
          data-reveal
          style={{
            fontSize: 'var(--font-size-4xl)',
            fontWeight: 700,
            marginBottom: 'var(--sp-4)',
            color: 'var(--c-bg)',
          }}
        >
          Prêt à rejoindre la coopérative ?
        </h2>
        <p
          data-reveal
          style={{
            color: 'var(--c-secondary)',
            marginBottom: 'var(--sp-8)',
            fontSize: 'var(--font-size-base)',
            transitionDelay: '0.15s',
          }}
        >
          Créez votre compte gratuitement et commencez à gérer vos récoltes dès aujourd'hui.
        </p>
        <div
          data-reveal
          style={{
            display: 'flex',
            gap: 'var(--sp-3)',
            justifyContent: 'center',
            flexWrap: 'wrap',
            transitionDelay: '0.3s',
          }}
        >
          <Link to="/inscription" className="btn btn-accent">
            Créer un compte
          </Link>
          <Link to="/aide" className="btn btn-ghost" style={{ color: 'var(--c-bg)', borderColor: 'var(--c-bg)' }}>
            Consulter l'aide
          </Link>
        </div>
      </section>
    </div>
  );
}
