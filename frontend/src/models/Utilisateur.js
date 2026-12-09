import { childText, childEls, xml } from '../services/xml.js';

export class Utilisateur {
  constructor({
    id = '',
    nom = '',
    prenom = '',
    email = '',
    telephone = '',
    commune = '',
    role = '',
    statut = '',
    dateCreation = '',
  } = {}) {
    this.id = id;
    this.nom = nom;
    this.prenom = prenom;
    this.email = email;
    this.telephone = telephone;
    this.commune = commune;
    this.role = role;
    this.statut = statut;
    this.dateCreation = dateCreation;
  }

  get fullName() {
    return `${this.prenom} ${this.nom}`.trim();
  }

  static fromXml(el) {
    return new Utilisateur({
      id: el.getAttribute('id') || '',
      nom: childText(el, 'nom'),
      prenom: childText(el, 'prenom'),
      email: childText(el, 'email'),
      telephone: childText(el, 'telephone'),
      commune: childText(el, 'commune'),
      role: childText(el, 'role'),
      statut: childText(el, 'statut'),
      dateCreation: childText(el, 'dateCreation'),
    });
  }

  /** Client-editable fields only: statut, dateCreation and the password hash are server-managed. */
  toXml() {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const leaves = [
      xml('nom', null, this.nom),
      xml('prenom', null, this.prenom),
      xml('email', null, this.email),
      xml('telephone', null, this.telephone),
      xml('commune', null, this.commune),
      xml('role', null, this.role),
    ].join('');
    const idAttr = this.id ? ` id="${String(this.id).replace(/[&<>"']/g, '')}"` : '';
    return `<utilisateur${idAttr}>${leaves}</utilisateur>`;
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'utilisateur').map(Utilisateur.fromXml);
  }
}
