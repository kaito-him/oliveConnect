import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import { tourneeService } from '../../services/tourneeService.js';
import { creneauLabel } from '../../models/Tournee.js';
import { formatDate, formatKg } from '../../utils/format.js';
import Alert from '../components/ui/Alert.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const ETAPE_STATUTS = [
  { value: 'A_RECOLTER', label: 'À récolter' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'RECOLTE', label: 'Récolté' },
];

const VERGER_STATUTS_LABEL = {
  A_RECOLTER: 'À récolter',
  EN_COURS: 'En cours',
  RECOLTE: 'Récolté',
};

/** Readonly: a finished or cancelled tournée */
function ReadOnlyView({ tournee }) {
  return (
    <div className="stack">
      <div
        style={{
          background: 'var(--c-surface)',
          border: '1px solid var(--c-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--sp-5)',
        }}
      >
        <dl className="stack stack-sm">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <dt style={{ color: 'var(--c-muted)' }}>Statut</dt>
            <dd>
              <Badge code={tournee.statut} />
            </dd>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <dt style={{ color: 'var(--c-muted)' }}>Avancement</dt>
            <dd style={{ fontWeight: 600 }}>{tournee.avancementPct}&nbsp;%</dd>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <dt style={{ color: 'var(--c-muted)' }}>Quantité récoltée</dt>
            <dd style={{ fontWeight: 600 }}>{formatKg(tournee.quantiteRecolteeKg)}</dd>
          </div>
        </dl>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Ordre</th>
            <th>Verger</th>
            <th>Agriculteur</th>
            <th>Qté estimée</th>
            <th>Qté récoltée</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {tournee.etapes.map((e) => (
            <tr key={e.ordre}>
              <td>{e.ordre}</td>
              <td>{e.vergerNom || '—'}</td>
              <td>{e.agriculteurNom || '—'}</td>
              <td>{formatKg(e.quantiteEstimeeKg)}</td>
              <td>{formatKg(e.quantiteKg)}</td>
              <td>
                <Badge code={e.statut} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {tournee.remarque && (
        <div>
          <strong>Remarque</strong>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: 'var(--sp-1)' }}>{tournee.remarque}</p>
        </div>
      )}
    </div>
  );
}

export default function ChefProgressPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tournee, setTournee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [success, setSuccess] = useState(false);

  /* ── form state ── */
  const [avancementPct, setAvancementPct] = useState(0);
  const [quantiteRecolteeKg, setQuantiteRecolteeKg] = useState(0);
  const [remarque, setRemarque] = useState('');
  const [etapes, setEtapes] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const t = await tourneeService.get(id);
      setTournee(t);
      setAvancementPct(t.avancementPct);
      setQuantiteRecolteeKg(t.quantiteRecolteeKg);
      setRemarque(t.remarque || '');
      setEtapes(
        t.etapes.map((e) => ({
          ordre: e.ordre,
          vergerNom: e.vergerNom,
          agriculteurNom: e.agriculteurNom,
          quantiteEstimeeKg: e.quantiteEstimeeKg,
          statut: e.statut || 'A_RECOLTER',
          quantiteKg: e.quantiteKg,
        })),
      );
    } catch (err) {
      setFetchError(err?.message || 'Tournée introuvable.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const updateEtape = (index, field, value) => {
    setEtapes((prev) => prev.map((e, i) => (i === index ? { ...e, [field]: value } : e)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    setSuccess(false);
    setSaving(true);
    try {
      const updated = await tourneeService.mettreAJourProgress(id, {
        avancementPct: Number(avancementPct),
        quantiteRecolteeKg: Number(quantiteRecolteeKg),
        remarque,
        etapes: etapes.map((e) => ({
          ordre: e.ordre,
          statut: e.statut,
          quantiteKg: Number(e.quantiteKg),
        })),
      });
      setTournee(updated);
      setAvancementPct(updated.avancementPct);
      setQuantiteRecolteeKg(updated.quantiteRecolteeKg);
      setRemarque(updated.remarque || '');
      setEtapes(
        updated.etapes.map((e) => ({
          ordre: e.ordre,
          vergerNom: e.vergerNom,
          agriculteurNom: e.agriculteurNom,
          quantiteEstimeeKg: e.quantiteEstimeeKg,
          statut: e.statut || 'A_RECOLTER',
          quantiteKg: e.quantiteKg,
        })),
      );
      setSuccess(true);
    } catch (err) {
      setSaveError(err?.message || "Erreur lors de la mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--sp-10)' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="stack">
        <Alert variant="danger">{fetchError}</Alert>
        <Link to="/chef/tournees" className="btn btn-ghost">
          ← Retour à mes tournées
        </Link>
      </div>
    );
  }

  const isEditable = tournee.statut === 'PLANIFIEE' || tournee.statut === 'EN_COURS';

  return (
    <div className="stack">
      <PageHeader
        title={`Tournée du ${formatDate(tournee.date)}`}
        subtitle={`${creneauLabel(tournee.creneau)} · Pressoir : ${tournee.pressoirNom || '—'}`}
        actions={
          <Link to="/chef/tournees" className="btn btn-ghost" style={{ minHeight: '44px' }}>
            ← Mes tournées
          </Link>
        }
      />

      {/* Summary strip */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--sp-4)',
          background: 'var(--c-surface)',
          border: '1px solid var(--c-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--sp-4) var(--sp-5)',
          alignItems: 'center',
        }}
      >
        <span>
          Statut&nbsp;: <Badge code={tournee.statut} />
        </span>
        <span style={{ color: 'var(--c-muted)' }}>|</span>
        <span>
          Volume estimé&nbsp;: <strong>{formatKg(tournee.volumeEstimeKg)}</strong>
        </span>
        <span style={{ color: 'var(--c-muted)' }}>|</span>
        <span>
          Vergers&nbsp;: <strong>{tournee.nbVergers}</strong>
        </span>
      </div>

      {!isEditable && (
        <>
          <Alert variant="info">
            Cette tournée est <strong>{tournee.statut.toLowerCase()}</strong> et ne peut plus être modifiée.
          </Alert>
          <ReadOnlyView tournee={tournee} />
        </>
      )}

      {isEditable && (
        <form onSubmit={handleSubmit} className="stack" noValidate>
          {saveError && <Alert variant="danger">{saveError}</Alert>}
          {success && (
            <Alert variant="success">
              Mise à jour enregistrée.{' '}
              {tournee.statut === 'TERMINEE' && (
                <span>La tournée est maintenant <strong>terminée</strong>.</span>
              )}
            </Alert>
          )}

          {/* ── Tournée-level fields ── */}
          <section
            style={{
              background: 'var(--c-surface)',
              border: '1px solid var(--c-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--sp-5)',
            }}
          >
            <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--sp-4)' }}>
              Avancement global
            </h2>

            <div className="row">
              <div className="field" style={{ flex: 1, minWidth: '180px' }}>
                <label htmlFor="avancement">Avancement (%)</label>
                <input
                  id="avancement"
                  type="number"
                  className="input"
                  min={0}
                  max={100}
                  step={1}
                  value={avancementPct}
                  onChange={(e) => setAvancementPct(e.target.value)}
                  required
                  style={{ minHeight: '44px' }}
                />
                <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>
                  Mettre à 100&nbsp;% pour marquer la tournée comme terminée.
                </span>
              </div>

              <div className="field" style={{ flex: 1, minWidth: '180px' }}>
                <label htmlFor="quantite">Quantité récoltée (kg)</label>
                <input
                  id="quantite"
                  type="number"
                  className="input"
                  min={0}
                  step={0.1}
                  value={quantiteRecolteeKg}
                  onChange={(e) => setQuantiteRecolteeKg(e.target.value)}
                  required
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: 'var(--sp-3)' }}>
              <label htmlFor="remarque">Remarque (facultatif)</label>
              <textarea
                id="remarque"
                className="input"
                rows={3}
                value={remarque}
                onChange={(e) => setRemarque(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
          </section>

          {/* ── Per-étape fields ── */}
          <section
            style={{
              background: 'var(--c-surface)',
              border: '1px solid var(--c-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--sp-5)',
            }}
          >
            <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--sp-4)' }}>
              Détail par verger
            </h2>

            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Verger</th>
                    <th>Agriculteur</th>
                    <th>Qté estimée</th>
                    <th>Qté récoltée (kg)</th>
                    <th>Statut verger</th>
                  </tr>
                </thead>
                <tbody>
                  {etapes.map((e, i) => (
                    <tr key={e.ordre}>
                      <td>{e.ordre}</td>
                      <td>{e.vergerNom || '—'}</td>
                      <td>{e.agriculteurNom || '—'}</td>
                      <td>{formatKg(e.quantiteEstimeeKg)}</td>
                      <td>
                        <input
                          type="number"
                          className="input"
                          min={0}
                          step={0.1}
                          value={e.quantiteKg}
                          onChange={(ev) => updateEtape(i, 'quantiteKg', ev.target.value)}
                          aria-label={`Quantité récoltée pour ${e.vergerNom || 'étape ' + e.ordre}`}
                          style={{ minHeight: '40px', width: '120px' }}
                        />
                      </td>
                      <td>
                        <select
                          className="select"
                          value={e.statut}
                          onChange={(ev) => updateEtape(i, 'statut', ev.target.value)}
                          aria-label={`Statut de ${e.vergerNom || 'étape ' + e.ordre}`}
                          style={{ minHeight: '40px' }}
                        >
                          {ETAPE_STATUTS.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)', marginTop: 'var(--sp-2)' }}>
              Le statut du verger correspondant sera mis à jour automatiquement (EN_COURS ou RÉCOLTÉ).
            </p>
          </section>

          <div style={{ display: 'flex', gap: 'var(--sp-3)', justifyContent: 'flex-end' }}>
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/chef/tournees')}
              style={{ minHeight: '44px' }}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              style={{ minHeight: '44px' }}
            >
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
