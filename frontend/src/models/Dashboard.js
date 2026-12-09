export class Dashboard {
  constructor(data) {
    this.rendementKgParHa = data.rendementKgParHa || 0;
    this.delaiMoyenJours = data.delaiMoyenJours || 0;
    this.tauxRemplissageBennesPct = data.tauxRemplissageBennesPct || 0;
    this.rendementParVariete = data.rendementParVariete || [];
    this.recoltesParStatut = data.recoltesParStatut || [];
    this.alertesParStatut = data.alertesParStatut || [];
    this.tourneesParStatut = data.tourneesParStatut || [];
    this.quantiteTotaleRecolteeKg = data.quantiteTotaleRecolteeKg || 0;
    this.nbVergersActifs = data.nbVergersActifs || 0;
    this.utilisationPressoirs = data.utilisationPressoirs || [];
  }

  static fromXml(rootEl) {
    const rendementKgParHa = parseFloat(rootEl.querySelector('rendementKgParHa')?.textContent) || 0;
    const delaiMoyenJours = parseFloat(rootEl.querySelector('delaiMoyenJours')?.textContent) || 0;
    const tauxRemplissageBennesPct = parseFloat(rootEl.querySelector('tauxRemplissageBennesPct')?.textContent) || 0;
    const quantiteTotaleRecolteeKg = parseFloat(rootEl.querySelector('quantiteTotaleRecolteeKg')?.textContent) || 0;
    const nbVergersActifs = parseInt(rootEl.querySelector('nbVergersActifs')?.textContent) || 0;

    const rendementParVariete = [];
    rootEl.querySelectorAll('rendementParVariete > variete').forEach(el => {
      rendementParVariete.push({
        variete: el.querySelector('variete')?.textContent || '',
        kgParHa: parseFloat(el.querySelector('kgParHa')?.textContent) || 0
      });
    });

    const recoltesParStatut = [];
    rootEl.querySelectorAll('recoltesParStatut > statut').forEach(el => {
      recoltesParStatut.push({
        statut: el.querySelector('statut')?.textContent || '',
        count: parseInt(el.querySelector('count')?.textContent) || 0
      });
    });

    const alertesParStatut = [];
    rootEl.querySelectorAll('alertesParStatut > statut').forEach(el => {
      alertesParStatut.push({
        statut: el.querySelector('statut')?.textContent || '',
        count: parseInt(el.querySelector('count')?.textContent) || 0
      });
    });

    const tourneesParStatut = [];
    rootEl.querySelectorAll('tourneesParStatut > statut').forEach(el => {
      tourneesParStatut.push({
        statut: el.querySelector('statut')?.textContent || '',
        count: parseInt(el.querySelector('count')?.textContent) || 0
      });
    });

    const utilisationPressoirs = [];
    rootEl.querySelectorAll('utilisationPressoirs > pressoir').forEach(el => {
      utilisationPressoirs.push({
        pressoirNom: el.querySelector('pressoirNom')?.textContent || '',
        kgRecus: parseFloat(el.querySelector('kgRecus')?.textContent) || 0,
        capaciteTotaleKg: parseFloat(el.querySelector('capaciteTotaleKg')?.textContent) || 0
      });
    });

    return new Dashboard({
      rendementKgParHa,
      delaiMoyenJours,
      tauxRemplissageBennesPct,
      rendementParVariete,
      recoltesParStatut,
      alertesParStatut,
      tourneesParStatut,
      quantiteTotaleRecolteeKg,
      nbVergersActifs,
      utilisationPressoirs
    });
  }
}
