import { xml } from '../services/xml.js';

export class InscriptionForm {
  constructor({
    nom = '',
    prenom = '',
    email = '',
    telephone = '',
    commune = '',
    motDePasse = '',
    confirmation = '',
    accepte = false,
  } = {}) {
    this.nom = nom;
    this.prenom = prenom;
    this.email = email;
    this.telephone = telephone;
    this.commune = commune;
    this.motDePasse = motDePasse;
    this.confirmation = confirmation;
    this.accepte = accepte;
  }

  /** <inscription> body. The confirmation and the checkbox never leave the browser. */
  toXml() {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const commune = this.commune.trim();
    const leaves = [
      xml('nom', null, this.nom.trim()),
      xml('prenom', null, this.prenom.trim()),
      xml('email', null, this.email.trim()),
      xml('telephone', null, this.telephone.trim()),
      commune ? xml('commune', null, commune) : '',
      xml('motDePasse', null, this.motDePasse),
    ].join('');
    return `<inscription>${leaves}</inscription>`;
  }
}
