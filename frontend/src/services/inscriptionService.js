import { http } from './httpClient.js';
import { Utilisateur } from '../models/Utilisateur.js';

export const inscriptionService = {
  /** @param {import('../models/InscriptionForm.js').InscriptionForm} form */
  async register(form) {
    const root = await http.post('/auth/register', form.toXml());
    return Utilisateur.fromXml(root);
  },
};
