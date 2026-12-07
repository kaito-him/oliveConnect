import { http } from './httpClient.js';
import { Verger } from '../models/Verger.js';

const base = (id) => `/vergers/${encodeURIComponent(id)}`;

export const vergerService = {
  async list() {
    return Verger.listFromXml(await http.get('/vergers'));
  },

  async get(id) {
    return Verger.fromXml(await http.get(base(id)));
  },

  async create(verger) {
    return Verger.fromXml(await http.post('/vergers', verger.toXml()));
  },

  async update(id, verger) {
    return Verger.fromXml(await http.put(base(id), verger.toXml()));
  },
};
