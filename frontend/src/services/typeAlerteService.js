import { http } from './httpClient.js';
import { TypeAlerte } from '../models/TypeAlerte.js';

export const typeAlerteService = {
  async list() {
    return TypeAlerte.listFromXml(await http.get('/types-alerte'));
  },
};
