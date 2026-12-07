import { http } from './httpClient.js';
import { xml } from './xml.js';
import { Compte } from '../models/Compte.js';

const base = (id) => `/utilisateurs/${encodeURIComponent(id)}`;

export const utilisateurService = {
  /** @param {{statut?: string, role?: string, q?: string}} [filters] */
  async list(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    const root = await http.get('/utilisateurs' + (qs ? `?${qs}` : ''));
    return Compte.listFromXml(root);
  },

  async create(compte) {
    return Compte.fromXml(await http.post('/utilisateurs', compte.toXml()));
  },

  async update(id, compte) {
    return Compte.fromXml(await http.put(base(id), compte.toXml()));
  },

  async valider(id, role) {
    const body = role ? `<decision>${xml('role', null, role)}</decision>` : null;
    return Compte.fromXml(await http.post(`${base(id)}/valider`, body));
  },

  async refuser(id) {
    return Compte.fromXml(await http.post(`${base(id)}/refuser`, null));
  },

  async desactiver(id) {
    return Compte.fromXml(await http.post(`${base(id)}/desactiver`, null));
  },

  async reactiver(id) {
    return Compte.fromXml(await http.post(`${base(id)}/reactiver`, null));
  },
};
