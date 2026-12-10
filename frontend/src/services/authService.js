import { http } from './httpClient.js';
import { xml } from './xml.js';
import { Session } from '../models/Session.js';
import { Utilisateur } from '../models/Utilisateur.js';

export const authService = {
  async login(email, motDePasse) {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const body = `<login>${xml('email', null, email)}${xml('motDePasse', null, motDePasse)}</login>`;
    const root = await http.post('/auth/login', body);
    return Session.fromXml(root);
  },

  async logout() {
    await http.post('/auth/logout', null);
  },

  async me() {
    const root = await http.get('/auth/me');
    return Utilisateur.fromXml(root);
  },

  /**
   * Update the signed-in user's own profile (e-mail and/or password).
   * @param {{ email?: string, ancienMotDePasse?: string, nouveauMotDePasse?: string }} data
   * @returns {Promise<Utilisateur>}
   */
  async updateProfile({ email, ancienMotDePasse, nouveauMotDePasse }) {
    const parts = [];
    if (email)             parts.push(xml('email',             null, email));
    if (ancienMotDePasse)  parts.push(xml('ancienMotDePasse',  null, ancienMotDePasse));
    if (nouveauMotDePasse) parts.push(xml('nouveauMotDePasse', null, nouveauMotDePasse));
    const body = `<profil>${parts.join('')}</profil>`;
    const root = await http.put('/auth/profil', body);
    return Utilisateur.fromXml(root);
  },
};
