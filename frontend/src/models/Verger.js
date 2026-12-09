import { childText, childNum, childEls, xml } from '../services/xml.js';

/** Parses a form value, accepting the French decimal comma. Returns NaN when empty or invalid. */
function toNumber(value) {
  if (typeof value === 'number') return value;
  const text = String(value ?? '').trim().replace(',', '.');
  return text === '' ? NaN : Number(text);
}

export class Verger {
  /**
   * Numeric fields may hold numbers (from the API) or raw strings (while a form is being edited).
   */
  constructor({
    id = '',
    agriculteurId = '',
    agriculteurNom = '',
    nom = '',
    parcelle = '',
    varieteId = '',
    varieteNom = '',
    superficieHa = '',
    nombreArbres = '',
    latitude = '',
    longitude = '',
    statut = '',
    maturite = '',
  } = {}) {
    this.id = id;
    this.agriculteurId = agriculteurId;
    this.agriculteurNom = agriculteurNom;
    this.nom = nom;
    this.parcelle = parcelle;
    this.varieteId = varieteId;
    this.varieteNom = varieteNom;
    this.superficieHa = superficieHa;
    this.nombreArbres = nombreArbres;
    this.latitude = latitude;
    this.longitude = longitude;
    this.statut = statut;
    this.maturite = maturite;
  }

  /** True when latitude and longitude are both valid numbers within range. */
  get hasPosition() {
    const lat = toNumber(this.latitude);
    const lng = toNumber(this.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  }

  static fromXml(el) {
    return new Verger({
      id: el.getAttribute('id') || '',
      agriculteurId: childText(el, 'agriculteurId'),
      agriculteurNom: childText(el, 'agriculteurNom'),
      nom: childText(el, 'nom'),
      parcelle: childText(el, 'parcelle'),
      varieteId: childText(el, 'varieteId'),
      varieteNom: childText(el, 'varieteNom'),
      superficieHa: childNum(el, 'superficieHa') ?? '',
      nombreArbres: childNum(el, 'nombreArbres') ?? '',
      latitude: childNum(el, 'latitude') ?? '',
      longitude: childNum(el, 'longitude') ?? '',
      statut: childText(el, 'statut'),
      maturite: childText(el, 'maturite'),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'verger').map(Verger.fromXml);
  }

  /** <verger> request body. statut, maturite and agriculteurId are server-managed and never sent. */
  toXml() {
    const arbres = String(this.nombreArbres ?? '').trim();
    const leaves = [
      xml('nom', null, this.nom.trim()),
      xml('parcelle', null, this.parcelle.trim()),
      xml('varieteId', null, this.varieteId),
      xml('superficieHa', null, toNumber(this.superficieHa)),
      arbres !== '' ? xml('nombreArbres', null, toNumber(this.nombreArbres)) : '',
      xml('latitude', null, toNumber(this.latitude)),
      xml('longitude', null, toNumber(this.longitude)),
    ].join('');
    return `<verger>${leaves}</verger>`;
  }

  /** @returns {Object<string,string>} field → French message (empty object when valid) */
  static validate(v) {
    const errors = {};
    if (!v.nom.trim()) errors.nom = 'Le nom du verger est obligatoire.';
    if (!v.parcelle.trim()) errors.parcelle = 'La parcelle est obligatoire.';
    if (!v.varieteId) errors.varieteId = 'Choisissez une variété.';

    const superficie = toNumber(v.superficieHa);
    if (!Number.isFinite(superficie) || superficie <= 0) {
      errors.superficieHa = 'La superficie doit être un nombre supérieur à 0.';
    }

    const arbresText = String(v.nombreArbres ?? '').trim();
    if (arbresText !== '') {
      const arbres = toNumber(arbresText);
      if (!Number.isInteger(arbres) || arbres < 0) {
        errors.nombreArbres = "Le nombre d'arbres doit être un entier supérieur ou égal à 0.";
      }
    }

    const lat = toNumber(v.latitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.latitude = 'La latitude doit être comprise entre -90 et 90.';
    }
    const lng = toNumber(v.longitude);
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      errors.longitude = 'La longitude doit être comprise entre -180 et 180.';
    }
    return errors;
  }
}

export { toNumber };
