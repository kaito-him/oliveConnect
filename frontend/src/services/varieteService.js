import { http } from './httpClient.js';
import { Variete } from '../models/Variete.js';

export const varieteService = {
  /** Active varieties (read-only referential). */
  async list() {
    return Variete.listFromXml(await http.get('/varietes'));
  },
};
