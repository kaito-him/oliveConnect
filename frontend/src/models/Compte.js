import { childText, childEls, xml } from '../services/xml.js';

/** Profiles (roles) from the project contract. */
export const ROLES = [
  'AGRICULTEUR',
  'RESPONSABLE_COLLECTE',
  'CHEF_EQUIPE',
  'RESPONSABLE_LOGISTIQUE',
  'RESPONSABLE_PRESSOIR',
  'ADMINISTRATEUR',
];

// Same rules as resources/xsd/compte.xsd (+ the letter/digit rule of the service).
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9+ ]{8,15}$/;

export class Compte {
  constructor({
    id = '',
    nom = '',
    prenom = '',
    email = '',
    telephone = '',
    commune = '',
    role = 'AGRICULTEUR',
    statut = '',
    dateCreation = '',
    motDePasse = '',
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
    this.motDePasse = motDePasse;
  }

  get fullName() {
    return `${this.prenom} ${this.nom}`.trim();
  }

  static fromXml(el) {
    return new Compte({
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

  /** <compte> request body. statut/dateCreation are server-managed; the password is sent when filled in. */
  toXml() {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const commune = this.commune.trim();
    const leaves = [
      xml('nom', null, this.nom.trim()),
      xml('prenom', null, this.prenom.trim()),
      xml('email', null, this.email.trim()),
      xml('telephone', null, this.telephone.trim()),
      commune ? xml('commune', null, commune) : '',
      xml('role', null, this.role),
      this.motDePasse ? xml('motDePasse', null, this.motDePasse) : '',
    ].join('');
    return `<compte>${leaves}</compte>`;
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'utilisateur').map(Compte.fromXml);
  }

  /** @returns {Object<string,string>} field → French message (empty object when valid) */
  static validate(c, creating) {
    const errors = {};
    const nom = c.nom.trim();
    const prenom = c.prenom.trim();
    if (nom.length < 2 || nom.length > 60) errors.nom = 'Le nom doit contenir entre 2 et 60 caractères.';
    if (prenom.length < 2 || prenom.length > 60) errors.prenom = 'Le prénom doit contenir entre 2 et 60 caractères.';
    if (!EMAIL_RE.test(c.email.trim())) errors.email = 'Saisissez une adresse e-mail valide.';
    if (!PHONE_RE.test(c.telephone.trim())) {
      errors.telephone = 'Le téléphone doit contenir 8 à 15 caractères : chiffres, espaces ou +.';
    }
    if (!ROLES.includes(c.role)) errors.role = 'Choisissez un profil.';
    if (creating) {
      if (c.motDePasse.length < 8) {
        errors.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères.';
      } else if (!/\p{L}/u.test(c.motDePasse) || !/\d/.test(c.motDePasse)) {
        errors.motDePasse = 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
      }
    }
    return errors;
  }
}
