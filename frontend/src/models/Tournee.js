import { childText, childNum, childEls, xml } from '../services/xml.js';

export const CRENEAUX = [
  { value: 'MATIN', label: 'Matin' },
  { value: 'APRES_MIDI', label: 'Après-midi' },
  { value: 'JOURNEE', label: 'Journée' },
];

export const STATUTS_TOURNEE = [
  { value: 'PLANIFIEE', label: 'Planifiée' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminée' },
  { value: 'CLOTUREE', label: 'Clôturée' },
  { value: 'ANNULEE', label: 'Annulée' },
];

export const creneauLabel = (value) => CRENEAUX.find((c) => c.value === value)?.label || value;

/** `<ouvriers><ouvrier id="…">libellé</ouvrier></ouvriers>` → [{ id, libelle }] */
function refs(el, wrapperTag, itemTag) {
  const wrapper = el.querySelector(':scope > ' + wrapperTag);
  return childEls(wrapper, itemTag).map((e) => ({ id: e.getAttribute('id') || '', libelle: e.textContent.trim() }));
}

export class Tournee {
  constructor({
    id = '',
    date = '',
    creneau = 'MATIN',
    statut = '',
    chefEquipeId = '',
    chefEquipeNom = '',
    pressoirId = '',
    pressoirNom = '',
    ouvriers = [],
    tracteurs = [],
    bennes = [],
    etapes = [],
    nbVergers = 0,
    volumeEstimeKg = 0,
    quantiteRecolteeKg = 0,
    avancementPct = 0,
    remarque = '',
    dateCreation = '',
  } = {}) {
    this.id = id;
    this.date = date;
    this.creneau = creneau;
    this.statut = statut;
    this.chefEquipeId = chefEquipeId;
    this.chefEquipeNom = chefEquipeNom;
    this.pressoirId = pressoirId;
    this.pressoirNom = pressoirNom;
    this.ouvriers = ouvriers;
    this.tracteurs = tracteurs;
    this.bennes = bennes;
    this.etapes = etapes;
    this.nbVergers = nbVergers;
    this.volumeEstimeKg = volumeEstimeKg;
    this.quantiteRecolteeKg = quantiteRecolteeKg;
    this.avancementPct = avancementPct;
    this.remarque = remarque;
    this.dateCreation = dateCreation;
  }

  get annulable() {
    return this.statut === 'PLANIFIEE';
  }

  static fromXml(el) {
    const etapesEl = el.querySelector(':scope > etapes');
    return new Tournee({
      id: el.getAttribute('id') || '',
      date: childText(el, 'date'),
      creneau: childText(el, 'creneau'),
      statut: childText(el, 'statut'),
      chefEquipeId: childText(el, 'chefEquipeId'),
      chefEquipeNom: childText(el, 'chefEquipeNom'),
      pressoirId: childText(el, 'pressoirId'),
      pressoirNom: childText(el, 'pressoirNom'),
      ouvriers: refs(el, 'ouvriers', 'ouvrier'),
      tracteurs: refs(el, 'tracteurs', 'tracteur'),
      bennes: refs(el, 'bennes', 'benne'),
      etapes: childEls(etapesEl, 'etape').map((e) => ({
        ordre: childNum(e, 'ordre') ?? 0,
        vergerId: childText(e, 'vergerId'),
        vergerNom: childText(e, 'vergerNom'),
        recolteId: childText(e, 'recolteId'),
        agriculteurNom: childText(e, 'agriculteurNom'),
        statut: childText(e, 'statut'),
        quantiteEstimeeKg: childNum(e, 'quantiteEstimeeKg') ?? 0,
        quantiteKg: childNum(e, 'quantiteKg') ?? 0,
      })),
      nbVergers: childNum(el, 'nbVergers') ?? 0,
      volumeEstimeKg: childNum(el, 'volumeEstimeKg') ?? 0,
      quantiteRecolteeKg: childNum(el, 'quantiteRecolteeKg') ?? 0,
      avancementPct: childNum(el, 'avancementPct') ?? 0,
      remarque: childText(el, 'remarque'),
      dateCreation: childText(el, 'dateCreation'),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'tournee').map(Tournee.fromXml);
  }

  /**
   * <tournee> request body of POST /tournees. Server-managed fields (statut, volume, avancement…) are never sent.
   * @param {{date: string, creneau: string, chefEquipeId: string, pressoirId: string,
   *   ouvrierIds: string[], tracteurIds: string[], benneIds: string[], recolteIds: string[], remarque?: string}} f
   */
  static requestXml(f) {
    // xml() escapes nested xml() output, so only leaf elements go through it.
    const list = (wrapper, item, ids) => `<${wrapper}>${ids.map((id) => xml(item, null, id)).join('')}</${wrapper}>`;
    const etapes = f.recolteIds
      .map((id, i) => `<etape>${xml('ordre', null, i + 1)}${xml('recolteId', null, id)}</etape>`)
      .join('');
    const remarque = (f.remarque || '').trim();
    return (
      '<tournee>' +
      xml('date', null, f.date) +
      xml('creneau', null, f.creneau) +
      (f.chefEquipeId ? xml('chefEquipeId', null, f.chefEquipeId) : '') +
      xml('pressoirId', null, f.pressoirId) +
      list('ouvrierIds', 'ouvrierId', f.ouvrierIds) +
      list('tracteurIds', 'tracteurId', f.tracteurIds) +
      list('benneIds', 'benneId', f.benneIds) +
      `<etapes>${etapes}</etapes>` +
      (remarque ? xml('remarque', null, remarque) : '') +
      '</tournee>'
    );
  }

  /**
   * Request body of PUT /tournees/{id}/progress — sent by CHEF_EQUIPE.
   * @param {{ avancementPct: number, quantiteRecolteeKg: number,
   *   etapes: Array<{ordre: number, statut: string, quantiteKg: number}>,
   *   remarque?: string }} f
   */
  static progressRequestXml(f) {
    const etapesXml = (f.etapes || [])
      .map(
        (e) =>
          `<etape>${xml('ordre', null, e.ordre)}${xml('statut', null, e.statut)}${xml('quantiteKg', null, e.quantiteKg)}</etape>`,
      )
      .join('');
    const remarque = (f.remarque || '').trim();
    return (
      '<progressRequest>' +
      xml('avancementPct', null, f.avancementPct) +
      xml('quantiteRecolteeKg', null, f.quantiteRecolteeKg) +
      `<etapes>${etapesXml}</etapes>` +
      (remarque ? xml('remarque', null, remarque) : '') +
      '</progressRequest>'
    );
  }
}

/**
 * The API puts its suggestions in the error details:
 *   "Date suggérée : 2026-11-24", "Pressoir alternatif : Nom [id=…] (… kg restants)", "aucune date proche".
 * @param {string[]} details
 * @returns {{dates: string[], pressoirs: {id: string, nom: string, restantKg: string}[], aucuneDate: boolean, lines: string[]}}
 *   lines = the details that are not suggestions (to display as plain text)
 */
export function parseSuggestions(details = []) {
  const out = { dates: [], pressoirs: [], aucuneDate: false, lines: [] };
  details.forEach((d) => {
    const date = /^Date suggérée\s*:\s*(\d{4}-\d{2}-\d{2})/.exec(d);
    const pressoir = /^Pressoir alternatif\s*:\s*(.+?)\s*\[id=([^\]]+)\]\s*(?:\((.*)\))?/.exec(d);
    if (date) out.dates.push(date[1]);
    else if (pressoir) out.pressoirs.push({ nom: pressoir[1], id: pressoir[2], restantKg: pressoir[3] || '' });
    else if (d === 'aucune date proche') out.aucuneDate = true;
    else out.lines.push(d);
  });
  return out;
}
