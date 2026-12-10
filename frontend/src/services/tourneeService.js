import { http } from './httpClient.js';
import { Tournee } from '../models/Tournee.js';
import { Proposition } from '../models/Proposition.js';
import { Disponibilites } from '../models/Disponibilites.js';

export const tourneeService = {
  /** Proposed order of passage. @param {string[]} recolteIds @param {string} [date] YYYY-MM-DD (rain warnings) */
  async proposer(recolteIds, date) {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return Proposition.fromXml(await http.post('/tournees/proposition' + qs, Proposition.requestXml(recolteIds)));
  },

  async disponibilites(date, creneau) {
    const qs = new URLSearchParams({ date, creneau }).toString();
    return Disponibilites.fromXml(await http.get(`/tournees/disponibilites?${qs}`));
  },

  async creer(fields) {
    return Tournee.fromXml(await http.post('/tournees', Tournee.requestXml(fields)));
  },

  /** @param {{statut?: string, date?: string}} [filters] */
  async list(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return Tournee.listFromXml(await http.get('/tournees' + (qs ? `?${qs}` : '')));
  },

  async get(id) {
    return Tournee.fromXml(await http.get(`/tournees/${encodeURIComponent(id)}`));
  },

  async annuler(id) {
    return Tournee.fromXml(await http.post(`/tournees/${encodeURIComponent(id)}/annuler`, null));
  },

  async supprimer(id) {
    await http.delete(`/tournees/${encodeURIComponent(id)}`);
  },

  /** CHEF_EQUIPE: list own assigned tournées. */
  async getMesTournees() {
    return Tournee.listFromXml(await http.get('/tournees/chef/mes-tournees'));
  },

  /**
   * CHEF_EQUIPE: update advancement, quantities and étape statuts.
   * @param {string} id
   * @param {{ avancementPct: number, quantiteRecolteeKg: number, etapes: Array<{ordre: number, statut: string, quantiteKg: number}>, remarque?: string }} data
   */
  async mettreAJourProgress(id, data) {
    return Tournee.fromXml(
      await http.put(`/tournees/${encodeURIComponent(id)}/progress`, Tournee.progressRequestXml(data)),
    );
  },
};
