import { http } from './httpClient.js';
import { Pressoir } from '../models/Pressoir.js';

const base = (id) => `/pressoirs/${encodeURIComponent(id)}`;

export const pressoirService = {
  async list() {
    return Pressoir.listFromXml(await http.get('/pressoirs'));
  },

  /** Updates nom / position / default daily capacity. */
  async update(id, pressoir) {
    return Pressoir.fromXml(await http.put(base(id), pressoir.toXml()));
  },

  /** Sets or replaces the override of a day (kg = 0 → closed). */
  async setCapacite(id, date, kg) {
    return Pressoir.fromXml(await http.put(`${base(id)}/capacites/${encodeURIComponent(date)}`, Pressoir.capaciteXml(kg)));
  },

  async removeCapacite(id, date) {
    return Pressoir.fromXml(await http.delete(`${base(id)}/capacites/${encodeURIComponent(date)}`));
  },
};
