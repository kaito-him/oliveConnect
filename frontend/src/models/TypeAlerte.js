import { childText, childBool, childEls } from '../services/xml.js';

export class TypeAlerte {
  constructor({ id = '', code = '', libelle = '', actif = true } = {}) {
    this.id = id;
    this.code = code;
    this.libelle = libelle;
    this.actif = actif;
  }

  static fromXml(el) {
    return new TypeAlerte({
      id: el.getAttribute('id') || '',
      code: childText(el, 'code'),
      libelle: childText(el, 'libelle'),
      actif: childBool(el, 'actif') ?? true,
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'typeAlerte').map(TypeAlerte.fromXml);
  }
}
