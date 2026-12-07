import { childText, childNum, childEls, xml } from '../services/xml.js';

export class Alerte {
  constructor({
    id = '',
    vergerId = '',
    vergerNom = '',
    agriculteurId = '',
    agriculteurNom = '',
    typeCode = '',
    typeLibelle = '',
    description = '',
    latitude = '',
    longitude = '',
    statut = '',
    dateSignalement = '',
    responsableId = '',
    commentaireTraitement = '',
    motifRejet = '',
    recolteId = '',
  } = {}) {
    this.id = id;
    this.vergerId = vergerId;
    this.vergerNom = vergerNom;
    this.agriculteurId = agriculteurId;
    this.agriculteurNom = agriculteurNom;
    this.typeCode = typeCode;
    this.typeLibelle = typeLibelle;
    this.description = description;
    this.latitude = latitude;
    this.longitude = longitude;
    this.statut = statut;
    this.dateSignalement = dateSignalement;
    this.responsableId = responsableId;
    this.commentaireTraitement = commentaireTraitement;
    this.motifRejet = motifRejet;
    this.recolteId = recolteId;
  }

  static fromXml(el) {
    return new Alerte({
      id: el.getAttribute('id') || '',
      vergerId: childText(el, 'vergerId'),
      vergerNom: childText(el, 'vergerNom'),
      agriculteurId: childText(el, 'agriculteurId'),
      agriculteurNom: childText(el, 'agriculteurNom'),
      typeCode: childText(el, 'typeCode'),
      typeLibelle: childText(el, 'typeLibelle'),
      description: childText(el, 'description'),
      latitude: childNum(el, 'latitude') ?? '',
      longitude: childNum(el, 'longitude') ?? '',
      statut: childText(el, 'statut'),
      dateSignalement: childText(el, 'dateSignalement'),
      responsableId: childText(el, 'responsableId'),
      commentaireTraitement: childText(el, 'commentaireTraitement'),
      motifRejet: childText(el, 'motifRejet'),
      recolteId: childText(el, 'recolteId'),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'alerte').map(Alerte.fromXml);
  }

  /** POST body — server-managed fields excluded. */
  toXml() {
    const leaves = [
      xml('vergerId', null, this.vergerId),
      xml('typeCode', null, this.typeCode),
      xml('description', null, this.description),
      xml('latitude', null, this.latitude),
      xml('longitude', null, this.longitude),
    ].join('');
    return `<alerte>${leaves}</alerte>`;
  }

  /** @returns {Object<string,string>} field → French message */
  static validate(a) {
    const errors = {};
    if (!a.vergerId) errors.vergerId = 'Choisissez un verger.';
    if (!a.typeCode) errors.typeCode = "Choisissez le type d'alerte.";
    const desc = (a.description || '').trim();
    if (desc.length < 5) errors.description = 'La description doit contenir au moins 5 caractères.';
    else if (desc.length > 500) errors.description = 'La description ne doit pas dépasser 500 caractères.';
    const lat = Number(a.latitude);
    const lng = Number(a.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.position = 'Placez la position sur la carte (latitude invalide).';
    } else if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      errors.position = 'Placez la position sur la carte (longitude invalide).';
    }
    return errors;
  }
}
