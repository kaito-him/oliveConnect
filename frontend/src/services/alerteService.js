import { http } from './httpClient.js';
import { Alerte } from '../models/Alerte.js';
import { xml } from './xml.js';

const base = (id) => `/alertes/${encodeURIComponent(id)}`;

export const alerteService = {
  /** @param {{statut?: string}} [filters] */
  async list(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const qs = params.toString();
    return Alerte.listFromXml(await http.get('/alertes' + (qs ? `?${qs}` : '')));
  },

  async get(id) {
    return Alerte.fromXml(await http.get(base(id)));
  },

  async signaler(alerte) {
    return Alerte.fromXml(await http.post('/alertes', alerte.toXml()));
  },

  // ── Traitement (Prompt 13) ────────────────────────────────────────────────

  async prendreEnCharge(id) {
    return Alerte.fromXml(await http.post(`${base(id)}/prendre-en-charge`, '<traitement/>'));
  },

  async cloturer(id, commentaire) {
    const body = `<traitement>${xml('commentaire', null, commentaire)}</traitement>`;
    return Alerte.fromXml(await http.post(`${base(id)}/cloturer`, body));
  },

  async rejeter(id, motif) {
    const body = `<traitement>${xml('motif', null, motif)}</traitement>`;
    return Alerte.fromXml(await http.post(`${base(id)}/rejeter`, body));
  },

  async transformerEnCollecteUrgente(id, quantiteEstimeeKg) {
    const body = `<traitement>${xml('quantiteEstimeeKg', null, quantiteEstimeeKg)}</traitement>`;
    return Alerte.fromXml(await http.post(`${base(id)}/transformer-en-collecte-urgente`, body));
  },
};
