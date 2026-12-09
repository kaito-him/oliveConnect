import { childText, xml } from '../services/xml.js';
import { Utilisateur } from './Utilisateur.js';

export class Session {
  constructor({ token = '', expiresAt = '', utilisateur = null } = {}) {
    this.token = token;
    this.expiresAt = expiresAt;
    this.utilisateur = utilisateur;
  }

  static fromXml(el) {
    const userEl = el.querySelector(':scope > utilisateur');
    return new Session({
      token: childText(el, 'token'),
      expiresAt: childText(el, 'expiresAt'),
      utilisateur: userEl ? Utilisateur.fromXml(userEl) : null,
    });
  }

  toXml() {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const user = this.utilisateur ? this.utilisateur.toXml() : '';
    return `<session>${xml('token', null, this.token)}${xml('expiresAt', null, this.expiresAt)}${user}</session>`;
  }

  static listFromXml(rootEl) {
    return Array.from(rootEl.querySelectorAll(':scope > session')).map(Session.fromXml);
  }
}
