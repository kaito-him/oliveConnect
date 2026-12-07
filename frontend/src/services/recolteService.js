import { http } from './httpClient.js';
import { xml } from './xml.js';
import { Recolte } from '../models/Recolte.js';

const base = (id) => `/recoltes/${encodeURIComponent(id)}`;

export const recolteService = {
  /** @param {{vergerId?: string, statut?: string, tri?: string}} [filters] */
  async list(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return Recolte.listFromXml(await http.get('/recoltes' + (qs ? `?${qs}` : '')));
  },

  async get(id) {
    return Recolte.fromXml(await http.get(base(id)));
  },

  async declarer(recolte) {
    return Recolte.fromXml(await http.post('/recoltes', recolte.toXml()));
  },

  async valider(id) {
    return Recolte.fromXml(await http.post(`${base(id)}/valider`, null));
  },

  async refuser(id, motif) {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    return Recolte.fromXml(await http.post(`${base(id)}/refuser`, `<decision>${xml('motif', null, motif)}</decision>`));
  },

  async demanderComplement(id, message) {
    return Recolte.fromXml(
      await http.post(`${base(id)}/demander-complement`, `<decision>${xml('message', null, message)}</decision>`)
    );
  },
};
