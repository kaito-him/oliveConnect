import { childText, childBool, childEls } from '../services/xml.js';

export class Variete {
  constructor({ id = '', nom = '', description = '', actif = true } = {}) {
    this.id = id;
    this.nom = nom;
    this.description = description;
    this.actif = actif;
  }

  static fromXml(el) {
    return new Variete({
      id: el.getAttribute('id') || '',
      nom: childText(el, 'nom'),
      description: childText(el, 'description'),
      actif: childBool(el, 'actif') !== false,
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'variete').map(Variete.fromXml);
  }
}
