export class Calendrier {
  constructor(data) {
    this.debut = data.debut || '';
    this.fin = data.fin || '';
    this.ressources = data.ressources || [];
    this.cases = data.cases || [];
  }

  static fromXml(rootEl) {
    const debut = rootEl.querySelector('debut')?.textContent || '';
    const fin = rootEl.querySelector('fin')?.textContent || '';

    const ressources = [];
    rootEl.querySelectorAll('ressource').forEach(el => {
      ressources.push({
        type: el.querySelector('type')?.textContent || '',
        id: el.querySelector('id')?.textContent || '',
        nom: el.querySelector('nom')?.textContent || ''
      });
    });

    const cases = [];
    rootEl.querySelectorAll('case').forEach(el => {
      cases.push({
        date: el.querySelector('date')?.textContent || '',
        creneau: el.querySelector('creneau')?.textContent || '',
        ressourceType: el.querySelector('ressourceType')?.textContent || '',
        ressourceId: el.querySelector('ressourceId')?.textContent || '',
        tourneeId: el.querySelector('tourneeId')?.textContent || '',
        tourneeStatut: el.querySelector('tourneeStatut')?.textContent || ''
      });
    });

    return new Calendrier({ debut, fin, ressources, cases });
  }
}
