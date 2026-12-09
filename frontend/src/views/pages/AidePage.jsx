import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronDown, FiChevronUp, FiMail } from 'react-icons/fi';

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

const FAQS = [
  {
    question: 'Comment créer un compte ?',
    answer: "Cliquez sur « S'inscrire » en haut de la page, remplissez le formulaire et choisissez votre rôle. Votre compte sera validé par un administrateur sous 24 h.",
  },
  {
    question: 'Comment déclarer une récolte ?',
    answer: "Connectez-vous, rendez-vous dans « Déclarer une récolte », sélectionnez votre verger, indiquez la quantité estimée et la date souhaitée, puis validez.",
  },
  {
    question: 'Comment ajouter un verger ?',
    answer: "Dans votre espace, accédez à « Mes vergers » puis cliquez sur « Ajouter un verger ». Renseignez le nom, la localisation GPS, la variété d'olive et la superficie.",
  },
  {
    question: 'Je ne reçois pas de notifications. Que faire ?',
    answer: "Vérifiez que vous êtes connecté. Les notifications apparaissent dans la cloche en haut à droite. Si le problème persiste, contactez votre administrateur.",
  },
  {
    question: 'Comment signaler une alerte sur mon verger ?',
    answer: "Depuis votre espace Agriculteur, cliquez sur « Signaler une alerte », choisissez le verger, le type d'alerte et décrivez le problème.",
  },
  {
    question: 'Comment planifier une tournée de collecte ?',
    answer: "En tant que responsable de collecte, accédez à « Planifier une tournée », sélectionnez les demandes, affectez les ressources disponibles et enregistrez.",
  },
  {
    question: 'Comment importer des données XML ?',
    answer: "L'import XML est réservé aux administrateurs. Rendez-vous dans « Administration > Import / export XML », déposez votre fichier XML et lancez l'import.",
  },
  {
    question: 'Comment récupérer mon mot de passe ?',
    answer: "La réinitialisation se fait via l'administrateur de votre coopérative. Contactez-le directement ou utilisez l'adresse e-mail de support ci-dessous.",
  },
];

const GUIDES = [
  {
    title: 'Guide agriculteur',
    steps: [
      "Créez votre compte et choisissez le rôle « Agriculteur ».",
      "Ajoutez vos vergers dans « Mes vergers » avec leur localisation.",
      "Déclarez une récolte depuis « Déclarer une récolte ».",
      "Signalez tout incident via « Signaler une alerte ».",
      "Consultez vos notifications pour suivre l'avancement.",
    ],
  },
  {
    title: 'Guide responsable de collecte',
    steps: [
      "Consultez les demandes reçues dans « Demandes de récolte ».",
      "Validez ou refusez chaque demande selon les disponibilités.",
      "Planifiez une tournée en affectant ressources et créneaux.",
      "Suivez les tournées en cours depuis « Tournées ».",
      "Traitez les alertes signalées par les agriculteurs.",
    ],
  },
  {
    title: 'Guide administrateur',
    steps: [
      "Accédez à « Administration > Comptes » pour gérer les utilisateurs.",
      "Validez les inscriptions en attente.",
      "Importez ou exportez des données XML depuis le module dédié.",
      "Consultez le tableau de bord pour suivre les indicateurs de la saison.",
    ],
  },
];

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ border: '1px solid var(--c-border-strong)', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--c-surface)', overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', gap: 'var(--sp-4)', padding: 'var(--sp-4) var(--sp-5)', minHeight: '56px',
          background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left',
          fontWeight: 600, fontSize: 'var(--font-size-base)', color: 'var(--c-ink)',
        }}
      >
        <span>{question}</span>
        <span style={{ flexShrink: 0, color: 'var(--c-primary-deep)', fontSize: '1.2rem' }}>
          {open ? <FiChevronUp /> : <FiChevronDown />}
        </span>
      </button>
      {open && (
        <p style={{ padding: 'var(--sp-4) var(--sp-5) var(--sp-5) calc(var(--sp-5) + 1.45rem)', borderTop: '1px solid var(--c-border)', color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.7 }}>
          {answer}
        </p>
      )}
    </div>
  );
}

export default function AidePage() {
  useScrollReveal();

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{ backgroundColor: 'var(--c-bg)', padding: 'var(--sp-20) var(--sp-4)', textAlign: 'center' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <h1 data-reveal style={{ fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', fontWeight: 700, color: 'var(--c-ink)', marginBottom: 'var(--sp-4)', lineHeight: 'var(--line-height-tight)' }}>
            Centre d'aide
          </h1>
          <p data-reveal style={{ fontSize: 'var(--font-size-lg)', color: 'var(--c-muted)', lineHeight: 1.7, transitionDelay: '0.15s' }}>
            Trouvez des réponses aux questions fréquentes et consultez les guides par rôle pour utiliser OliveConnect efficacement.
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ backgroundColor: 'var(--c-surface)', borderTop: '1px solid var(--c-border)', borderBottom: '1px solid var(--c-border)', padding: 'var(--sp-20) max(var(--sp-4), calc((100% - 800px) / 2))' }}>
        <h2 data-reveal style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 700, marginBottom: 'var(--sp-8)', color: 'var(--c-ink)' }}>
          Questions fréquentes
        </h2>
        <div data-reveal style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {FAQS.map((faq) => (
            <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </section>

      {/* ── Guides ── */}
      <section style={{ backgroundColor: 'var(--c-primary-soft)', padding: 'var(--sp-20) var(--sp-4)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 data-reveal style={{ textAlign: 'center', fontSize: 'var(--font-size-4xl)', fontWeight: 700, marginBottom: 'var(--sp-10)', color: 'var(--c-ink)' }}>
            Guides par rôle
          </h2>
          <div className="grid-3">
            {GUIDES.map((guide, i) => (
              <div key={guide.title} data-reveal className="card" style={{ paddingTop: 'var(--sp-6)', transitionDelay: `${i * 0.12}s` }}>
                <h3 style={{ margin: 'calc(-1 * var(--sp-6)) calc(-1 * var(--sp-6)) var(--sp-5)', padding: 'var(--sp-5) var(--sp-6) var(--sp-4)', backgroundColor: 'var(--c-ink-deep)', borderRadius: 'calc(var(--radius-xl) - 1px) calc(var(--radius-xl) - 1px) 0 0', fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--c-bg)' }}>
                  {guide.title}
                </h3>
                <ol style={{ paddingLeft: 'var(--sp-4)', margin: 0 }}>
                  {guide.steps.map((step, j) => (
                    <li key={j} style={{ color: 'var(--c-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6, marginBottom: 'var(--sp-2)' }}>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section style={{ padding: 'var(--sp-20) var(--sp-4)', textAlign: 'center', backgroundColor: 'var(--c-ink-deep)', backgroundImage: 'var(--texture-leaf), var(--grad-grove)', backgroundSize: '96px 96px, 100% 100%', backgroundRepeat: 'repeat, no-repeat' }}>
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <span style={{ fontSize: '2.5rem', display: 'inline-flex', alignItems: 'center', marginBottom: 'var(--sp-4)', color: 'var(--c-accent)' }} aria-hidden="true">
            <FiMail />
          </span>
          <h2 data-reveal style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 700, marginBottom: 'var(--sp-3)', color: 'var(--c-bg)' }}>
            Vous n'avez pas trouvé votre réponse ?
          </h2>
          <p data-reveal style={{ color: 'var(--c-secondary)', marginBottom: 'var(--sp-6)', fontSize: 'var(--font-size-base)', lineHeight: 1.6, transitionDelay: '0.15s' }}>
            Contactez l'administrateur de votre coopérative ou écrivez-nous à{' '}
            <a href="mailto:support@oliveconnect.fr" style={{ color: 'var(--c-accent)', fontWeight: 600 }}>
              support@oliveconnect.fr
            </a>
            . Nous répondons sous 48 h ouvrées.
          </p>
          <div data-reveal style={{ display: 'flex', gap: 'var(--sp-3)', justifyContent: 'center', flexWrap: 'wrap', transitionDelay: '0.3s' }}>
            <Link to="/informations" className="btn btn-ghost" style={{ color: 'var(--c-bg)', borderColor: 'var(--c-bg)' }}>En savoir plus</Link>
            <Link to="/inscription" className="btn btn-primary" style={{ background: 'var(--grad-sun)', borderColor: 'var(--c-accent-deep)' }}>Créer un compte</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
