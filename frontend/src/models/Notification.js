import { childText, childNum, childBool, childEls } from '../services/xml.js';

export class Notification {
  constructor({ id = '', destinataireId = '', message = '', priorite = 'NORMALE', dateEnvoi = '', lue = false, canal = 'APP' } = {}) {
    this.id = id;
    this.destinataireId = destinataireId;
    this.message = message;
    this.priorite = priorite;
    this.dateEnvoi = dateEnvoi;
    this.lue = lue;
    this.canal = canal;
  }

  get isHaute() {
    return this.priorite === 'HAUTE';
  }

  static fromXml(el) {
    return new Notification({
      id: el.getAttribute('id') || '',
      destinataireId: childText(el, 'destinataireId'),
      message: childText(el, 'message'),
      priorite: childText(el, 'priorite'),
      dateEnvoi: childText(el, 'dateEnvoi'),
      lue: childBool(el, 'lue') ?? false,
      canal: childText(el, 'canal'),
    });
  }

  static listFromXml(rootEl) {
    return childEls(rootEl, 'notification').map(Notification.fromXml);
  }

  /** <unread><count/></unread> → number */
  static countFromXml(rootEl) {
    return childNum(rootEl, 'count') ?? 0;
  }

  /** Relative time in French: "à l'instant", "il y a 5 min", "il y a 3 h", "il y a 2 j", then the date. */
  relativeTime(now = Date.now()) {
    const t = new Date(this.dateEnvoi).getTime();
    if (Number.isNaN(t)) return '';
    const minutes = Math.floor((now - t) / 60000);
    if (minutes < 1) return "à l'instant";
    if (minutes < 60) return `il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `il y a ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `il y a ${days} j`;
    return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
