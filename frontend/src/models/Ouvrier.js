import { childText, childBool, childEls } from '../services/xml.js';

const PHONE_RE = /^[0-9+ ]{8,15}$/;

export class Ouvrier {
  constructor({ id = '', nom = '', telephone = '', disponible = true } = {}) {
    this.id = id;
    this.nom = nom;
    this.telephone = telephone;
    this.disponible = disponible;
  }

  static fromXml(el) {
    return new Ouvrier({
      id: el.getAttribute('id') || '',
      nom: childText(el, 'nom'),
      telephone: childText(el, 'telephone'),
      disponible: childBool(el, 'disponible') ?? false,
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'ouvrierSaisonnier').map(Ouvrier.fromXml);
  }

  /** <ouvrierSaisonnier> request body. */
  toXml() {
    return (
      '<ouvrierSaisonnier>' +
      `<nom>${esc(this.nom.trim())}</nom>` +
      `<telephone>${esc(this.telephone.trim())}</telephone>` +
      `<disponible>${this.disponible ? 'true' : 'false'}</disponible>` +
      '</ouvrierSaisonnier>'
    );
  }

  /** @returns {Object<string,string>} field → French message (empty object when valid) */
  static validate(o) {
    const errors = {};
    if (!o.nom.trim()) errors.nom = 'Le nom est obligatoire.';
    if (!PHONE_RE.test(o.telephone.trim())) {
      errors.telephone = 'Le téléphone doit contenir 8 à 15 caractères : chiffres, espaces ou +.';
    }
    return errors;
  }
}

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}
