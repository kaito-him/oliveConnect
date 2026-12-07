import { childText, childNum, childBool, childEls, childList, xml } from '../services/xml.js';

export class Proposition {
  constructor({ items = [], avertissements = [], volumeTotalKg = 0 } = {}) {
    /** Items in the proposed order of passage. */
    this.items = items;
    this.avertissements = avertissements;
    this.volumeTotalKg = volumeTotalKg;
  }

  get recolteIds() {
    return this.items.map((i) => i.recolteId);
  }

  static fromXml(el) {
    const itemsEl = el.querySelector(':scope > items');
    return new Proposition({
      items: childEls(itemsEl, 'item').map((e) => ({
        ordre: childNum(e, 'ordre') ?? 0,
        recolteId: childText(e, 'recolteId'),
        vergerId: childText(e, 'vergerId'),
        vergerNom: childText(e, 'vergerNom'),
        agriculteurNom: childText(e, 'agriculteurNom'),
        urgence: childBool(e, 'urgence') ?? false,
        maturite: childText(e, 'maturite'),
        distanceKm: childNum(e, 'distanceKm') ?? 0,
        quantiteEstimeeKg: childNum(e, 'quantiteEstimeeKg') ?? 0,
      })),
      avertissements: childList(el, 'avertissements', 'avertissement'),
      volumeTotalKg: childNum(el, 'volumeTotalKg') ?? 0,
    });
  }

  /** <propositionRequest> body of POST /tournees/proposition. */
  static requestXml(recolteIds) {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    return `<propositionRequest><recolteIds>${recolteIds.map((id) => xml('recolteId', null, id)).join('')}</recolteIds></propositionRequest>`;
  }
}
