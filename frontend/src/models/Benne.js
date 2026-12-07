import { childText, childNum, childBool, childEls } from '../services/xml.js';
import { esc } from './Ouvrier.js';
import { ETATS } from './Tracteur.js';

export class Benne {
  /** capaciteKg is a number from the API, a raw string while a form is edited. */
  constructor({ id = '', code = '', capaciteKg = '', etat = 'BON', disponible = true } = {}) {
    this.id = id;
    this.code = code;
    this.capaciteKg = capaciteKg;
    this.etat = etat;
    this.disponible = disponible;
  }

  static fromXml(el) {
    return new Benne({
      id: el.getAttribute('id') || '',
      code: childText(el, 'code'),
      capaciteKg: childNum(el, 'capaciteKg') ?? '',
      etat: childText(el, 'etat'),
      disponible: childBool(el, 'disponible') ?? false,
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'benne').map(Benne.fromXml);
  }

  toXml() {
    return (
      '<benne>' +
      `<code>${esc(this.code.trim())}</code>` +
      `<capaciteKg>${Number(String(this.capaciteKg).trim())}</capaciteKg>` +
      `<etat>${esc(this.etat)}</etat>` +
      `<disponible>${this.disponible ? 'true' : 'false'}</disponible>` +
      '</benne>'
    );
  }

  static validate(b) {
    const errors = {};
    if (!b.code.trim()) errors.code = 'Le code est obligatoire.';
    const text = String(b.capaciteKg ?? '').trim();
    const kg = Number(text);
    if (text === '' || !Number.isInteger(kg) || kg < 100 || kg > 5000) {
      errors.capaciteKg = 'La capacité doit être un entier compris entre 100 et 5000 kg.';
    }
    if (!ETATS.includes(b.etat)) errors.etat = 'Choisissez un état.';
    return errors;
  }
}
