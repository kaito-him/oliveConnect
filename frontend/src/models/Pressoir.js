import { childText, childNum, childEls } from '../services/xml.js';
import { esc } from './Ouvrier.js';

/** Parses a form value, accepting the French decimal comma. Returns NaN when empty or invalid. */
function toNumber(value) {
  if (typeof value === 'number') return value;
  const text = String(value ?? '').trim().replace(',', '.');
  return text === '' ? NaN : Number(text);
}

const dayOf = (el) => ({ date: childText(el, 'date'), kg: childNum(el, 'kg') ?? 0 });

export class Pressoir {
  constructor({
    id = '',
    nom = '',
    latitude = '',
    longitude = '',
    capaciteParDefautKg = '',
    capaciteEffectiveAujourdhui = 0,
    capacites = [],
    prochains14Jours = [],
  } = {}) {
    this.id = id;
    this.nom = nom;
    this.latitude = latitude;
    this.longitude = longitude;
    this.capaciteParDefautKg = capaciteParDefautKg;
    this.capaciteEffectiveAujourdhui = capaciteEffectiveAujourdhui;
    /** per-day overrides [{date, kg}] sorted by date */
    this.capacites = capacites;
    /** effective capacity of the next 14 days [{date, kg}] */
    this.prochains14Jours = prochains14Jours;
  }

  static fromXml(el) {
    const wrapper = (name) => el.querySelector(`:scope > ${name}`);
    return new Pressoir({
      id: el.getAttribute('id') || '',
      nom: childText(el, 'nom'),
      latitude: childNum(el, 'latitude') ?? '',
      longitude: childNum(el, 'longitude') ?? '',
      capaciteParDefautKg: childNum(el, 'capaciteParDefautKg') ?? '',
      capaciteEffectiveAujourdhui: childNum(el, 'capaciteEffectiveAujourdhui') ?? 0,
      capacites: childEls(wrapper('capacites'), 'capacite').map(dayOf),
      prochains14Jours: childEls(wrapper('prochains14Jours'), 'jour').map(dayOf),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'pressoir').map(Pressoir.fromXml);
  }

  /** <pressoir> request body (the overrides are never sent: they have their own endpoints). */
  toXml() {
    return (
      '<pressoir>' +
      `<nom>${esc(this.nom.trim())}</nom>` +
      `<latitude>${toNumber(this.latitude)}</latitude>` +
      `<longitude>${toNumber(this.longitude)}</longitude>` +
      `<capaciteParDefautKg>${toNumber(this.capaciteParDefautKg)}</capaciteParDefautKg>` +
      '</pressoir>'
    );
  }

  /** Body of PUT /pressoirs/{id}/capacites/{date}. */
  static capaciteXml(kg) {
    return `<capacite><kg>${toNumber(kg)}</kg></capacite>`;
  }

  /** The effective capacity of a day is flagged when an override exists for it. */
  isOverride(date) {
    return this.capacites.some((c) => c.date === date);
  }

  /** Default capacity: integer > 0. @returns {string} French message or '' */
  static validateDefaut(value) {
    const kg = toNumber(value);
    return Number.isInteger(kg) && kg > 0 ? '' : 'La capacité doit être un entier supérieur à 0.';
  }

  /** Override: date within today … today + 120 days, kg integer ≥ 0. @returns {Object<string,string>} */
  static validateOverride(date, kg, minDate, maxDate) {
    const errors = {};
    if (!date) errors.date = 'Choisissez une date.';
    else if (date < minDate) errors.date = "La date doit être aujourd'hui ou ultérieure.";
    else if (date > maxDate) errors.date = "La date ne peut pas dépasser 120 jours à partir d'aujourd'hui.";
    const n = toNumber(kg);
    if (!Number.isInteger(n) || n < 0) errors.kg = 'La capacité doit être un entier supérieur ou égal à 0.';
    return errors;
  }
}
