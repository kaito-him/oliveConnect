export class CarteVerger {
  constructor(data) {
    this.id = data.id || '';
    this.latitude = data.latitude || 0;
    this.longitude = data.longitude || 0;
    this.varieteNom = data.varieteNom || '';
    this.maturite = data.maturite || '';
    this.statutRecolte = data.statutRecolte || '';
    this.nom = data.nom || null;
    this.parcelle = data.parcelle || null;
    this.superficieHa = data.superficieHa || null;
    this.agriculteurNom = data.agriculteurNom || null;
    this.recolteActiveId = data.recolteActiveId || null;
    this.recolteActiveStatut = data.recolteActiveStatut || null;
    this.alertesOuvertesCount = data.alertesOuvertesCount || 0;
    this.propre = data.propre || false;
  }

  static fromXml(el) {
    return new CarteVerger({
      id: el.getAttribute('id'),
      latitude: parseFloat(el.querySelector('latitude')?.textContent) || 0,
      longitude: parseFloat(el.querySelector('longitude')?.textContent) || 0,
      varieteNom: el.querySelector('varieteNom')?.textContent || '',
      maturite: el.querySelector('maturite')?.textContent || '',
      statutRecolte: el.querySelector('statutRecolte')?.textContent || '',
      nom: el.querySelector('nom')?.textContent || null,
      parcelle: el.querySelector('parcelle')?.textContent || null,
      superficieHa: parseFloat(el.querySelector('superficieHa')?.textContent) || null,
      agriculteurNom: el.querySelector('agriculteurNom')?.textContent || null,
      recolteActiveId: el.querySelector('recolteActiveId')?.textContent || null,
      recolteActiveStatut: el.querySelector('recolteActiveStatut')?.textContent || null,
      alertesOuvertesCount: parseInt(el.querySelector('alertesOuvertesCount')?.textContent) || 0,
      propre: el.querySelector('propre')?.textContent === 'true'
    });
  }

  static listFromXml(rootEl) {
    const vergers = rootEl.querySelectorAll('verger');
    return Array.from(vergers).map(el => CarteVerger.fromXml(el));
  }
}
