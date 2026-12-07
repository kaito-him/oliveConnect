import { childText, childBool, childEls } from '../services/xml.js';
import { esc } from './Ouvrier.js';

const PLATE_RE = /^[0-9A-Za-z \-]{3,15}$/;

export const ETATS = ['BON', 'EN_MAINTENANCE', 'HORS_SERVICE'];

export class Tracteur {
  constructor({ id = '', immatriculation = '', etat = 'BON', disponible = true } = {}) {
    this.id = id;
    this.immatriculation = immatriculation;
    this.etat = etat;
    this.disponible = disponible;
  }

  static fromXml(el) {
    return new Tracteur({
      id: el.getAttribute('id') || '',
      immatriculation: childText(el, 'immatriculation'),
      etat: childText(el, 'etat'),
      disponible: childBool(el, 'disponible') ?? false,
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'tracteur').map(Tracteur.fromXml);
  }

  toXml() {
    return (
      '<tracteur>' +
      `<immatriculation>${esc(this.immatriculation.trim())}</immatriculation>` +
      `<etat>${esc(this.etat)}</etat>` +
      `<disponible>${this.disponible ? 'true' : 'false'}</disponible>` +
      '</tracteur>'
    );
  }

  static validate(t) {
    const errors = {};
    if (!t.immatriculation.trim()) {
      errors.immatriculation = "L'immatriculation est obligatoire.";
    } else if (!PLATE_RE.test(t.immatriculation.trim())) {
      errors.immatriculation = "L'immatriculation doit contenir 3 à 15 caractères : lettres, chiffres, espaces ou tirets.";
    }
    if (!ETATS.includes(t.etat)) errors.etat = 'Choisissez un état.';
    return errors;
  }
}
