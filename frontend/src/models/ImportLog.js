import { childText, childNum, childEls } from '../services/xml.js';

export class ImportLog {
  constructor({
    id = '',
    source = '',
    origine = '',
    fichier = '',
    date = '',
    statut = '',
    crees = 0,
    misAJour = 0,
    rejetes = 0,
    erreurs = [],
  } = {}) {
    this.id = id;
    this.source = source;
    this.origine = origine;
    this.fichier = fichier;
    this.date = date;
    this.statut = statut;
    this.crees = crees;
    this.misAJour = misAJour;
    this.rejetes = rejetes;
    /** [{ligne, element, message}] */
    this.erreurs = erreurs;
  }

  get succes() {
    return this.statut === 'SUCCES';
  }

  static fromXml(el) {
    const wrapper = el.querySelector(':scope > erreurs');
    return new ImportLog({
      id: el.getAttribute('id') || '',
      source: childText(el, 'source'),
      origine: childText(el, 'origine'),
      fichier: childText(el, 'fichier'),
      date: childText(el, 'date'),
      statut: childText(el, 'statut'),
      crees: childNum(el, 'crees') ?? 0,
      misAJour: childNum(el, 'misAJour') ?? 0,
      rejetes: childNum(el, 'rejetes') ?? 0,
      erreurs: childEls(wrapper, 'erreur').map((e) => ({
        ligne: childNum(e, 'ligne') ?? 0,
        element: childText(e, 'element'),
        message: childText(e, 'message'),
      })),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'importLog').map(ImportLog.fromXml);
  }
}
