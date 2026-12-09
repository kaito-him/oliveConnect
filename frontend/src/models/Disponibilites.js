import { childText, childNum, childEls } from '../services/xml.js';

function list(el, wrapperTag, itemTag, build) {
  const wrapper = el.querySelector(':scope > ' + wrapperTag);
  return childEls(wrapper, itemTag).map((e) => build(e, e.getAttribute('id') || ''));
}

/** Resources free on a date/slot + remaining capacity of each pressoir (GET /tournees/disponibilites). */
export class Disponibilites {
  constructor({ date = '', creneau = '', ouvriers = [], tracteurs = [], bennes = [], chefs = [], pressoirs = [] } = {}) {
    this.date = date;
    this.creneau = creneau;
    this.ouvriers = ouvriers;
    this.tracteurs = tracteurs;
    this.bennes = bennes;
    this.chefs = chefs;
    this.pressoirs = pressoirs;
  }

  static fromXml(el) {
    return new Disponibilites({
      date: childText(el, 'date'),
      creneau: childText(el, 'creneau'),
      ouvriers: list(el, 'ouvriers', 'ouvrier', (e, id) => ({
        id,
        nom: childText(e, 'nom'),
        telephone: childText(e, 'telephone'),
      })),
      tracteurs: list(el, 'tracteurs', 'tracteur', (e, id) => ({ id, immatriculation: childText(e, 'immatriculation') })),
      bennes: list(el, 'bennes', 'benne', (e, id) => ({
        id,
        code: childText(e, 'code'),
        capaciteKg: childNum(e, 'capaciteKg') ?? 0,
      })),
      chefs: list(el, 'chefsEquipe', 'chefEquipe', (e, id) => ({ id, nom: childText(e, 'nom') })),
      pressoirs: list(el, 'pressoirs', 'pressoir', (e, id) => ({
        id,
        nom: childText(e, 'nom'),
        capaciteKg: childNum(e, 'capaciteKg') ?? 0,
        capaciteRestanteKg: childNum(e, 'capaciteRestanteKg') ?? 0,
      })),
    });
  }
}
