import { childText, childNum, childEls, xml } from '../services/xml.js';

export const MOTIFS = [
  { value: 'MATURITE_AVANCEE', label: 'Maturité avancée' },
  { value: 'PLUIE_ANNONCEE', label: 'Pluie annoncée' },
  { value: 'AUTRE', label: 'Autre' },
];

/** Today's date (local time) as YYYY-MM-DD, as expected by <input type="date" min>. */
export function localTodayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toNumber(value) {
  if (typeof value === 'number') return value;
  const text = String(value ?? '').trim().replace(',', '.');
  return text === '' ? NaN : Number(text);
}

export class Recolte {
  constructor({
    id = '',
    vergerId = '',
    vergerNom = '',
    varieteNom = '',
    agriculteurId = '',
    agriculteurNom = '',
    type = 'PLANIFIEE',
    dateSouhaitee = '',
    motif = '',
    quantiteEstimeeKg = '',
    remarques = '',
    statut = '',
    motifRefus = '',
    messageComplement = '',
    dateDeclaration = '',
    tourneeId = '',
    tourneeDate = '',
  } = {}) {
    this.id = id;
    this.vergerId = vergerId;
    this.vergerNom = vergerNom;
    this.varieteNom = varieteNom;
    this.agriculteurId = agriculteurId;
    this.agriculteurNom = agriculteurNom;
    this.type = type;
    this.dateSouhaitee = dateSouhaitee;
    this.motif = motif;
    this.quantiteEstimeeKg = quantiteEstimeeKg;
    this.remarques = remarques;
    this.statut = statut;
    this.motifRefus = motifRefus;
    this.messageComplement = messageComplement;
    this.dateDeclaration = dateDeclaration;
    this.tourneeId = tourneeId;
    this.tourneeDate = tourneeDate;
  }

  get urgente() {
    return this.type === 'URGENTE';
  }

  static fromXml(el) {
    return new Recolte({
      id: el.getAttribute('id') || '',
      vergerId: childText(el, 'vergerId'),
      vergerNom: childText(el, 'vergerNom'),
      varieteNom: childText(el, 'varieteNom'),
      agriculteurId: childText(el, 'agriculteurId'),
      agriculteurNom: childText(el, 'agriculteurNom'),
      type: childText(el, 'type'),
      dateSouhaitee: childText(el, 'dateSouhaitee'),
      motif: childText(el, 'motif'),
      quantiteEstimeeKg: childNum(el, 'quantiteEstimeeKg') ?? '',
      remarques: childText(el, 'remarques'),
      statut: childText(el, 'statut'),
      motifRefus: childText(el, 'motifRefus'),
      messageComplement: childText(el, 'messageComplement'),
      dateDeclaration: childText(el, 'dateDeclaration'),
      tourneeId: childText(el, 'tourneeId'),
      tourneeDate: childText(el, 'tourneeDate'),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'recolte').map(Recolte.fromXml);
  }

  /** <recolte> request body. Server-managed fields (statut, agriculteurId, dates…) are never sent. */
  toXml() {
    const remarques = (this.remarques || '').trim();
    const leaves = [
      xml('vergerId', null, this.vergerId),
      xml('type', null, this.type),
      this.type === 'PLANIFIEE' ? xml('dateSouhaitee', null, this.dateSouhaitee) : '',
      this.type === 'URGENTE' ? xml('motif', null, this.motif) : '',
      xml('quantiteEstimeeKg', null, toNumber(this.quantiteEstimeeKg)),
      remarques ? xml('remarques', null, remarques) : '',
    ].join('');
    return `<recolte>${leaves}</recolte>`;
  }

  /** @returns {Object<string,string>} field → French message (empty object when valid) */
  static validate(r) {
    const errors = {};
    if (!r.vergerId) errors.vergerId = 'Choisissez un verger.';
    if (r.type === 'PLANIFIEE') {
      if (!r.dateSouhaitee) errors.dateSouhaitee = 'Choisissez la date souhaitée.';
      else if (r.dateSouhaitee < localTodayIso()) errors.dateSouhaitee = 'La date ne peut pas être dans le passé.';
    } else if (!MOTIFS.some((m) => m.value === r.motif)) {
      errors.motif = "Choisissez le motif de l'urgence.";
    }
    const kg = toNumber(r.quantiteEstimeeKg);
    if (!Number.isFinite(kg) || kg <= 0) {
      errors.quantiteEstimeeKg = 'La quantité estimée doit être un nombre supérieur à 0.';
    }
    return errors;
  }
}
