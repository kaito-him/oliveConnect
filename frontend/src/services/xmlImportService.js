import { http } from './httpClient.js';
import { ImportLog } from '../models/ImportLog.js';

export const xmlImportService = {
  /**
   * Imports a document. A rejected document answers 422 with the journal entry as body, which the http
   * client cannot expose: the entry is then read back from the journal (it is always persisted).
   * @returns {Promise<ImportLog>}
   */
  async importer(source, text, dryRun) {
    try {
      const params = `source=${encodeURIComponent(source)}&dryRun=${dryRun ? 'true' : 'false'}`;
      return ImportLog.fromXml(await http.post(`/xml/import?${params}`, text));
    } catch (err) {
      // no <error> element in the body (code stays the bare status): it was an <importLog>
      if (err && err.status === 422 && err.code === '422') {
        const latest = (await xmlImportService.journal()).find((l) => l.source === source && l.origine === 'MANUEL');
        if (latest) return latest;
      }
      throw err;
    }
  },

  async journal() {
    return ImportLog.listFromXml(await http.get('/xml/imports'));
  },

  async journalEntry(id) {
    return ImportLog.fromXml(await http.get(`/xml/imports/${encodeURIComponent(id)}`));
  },

  /** Raw XML of a generated export (REFERENTIELS | DYNAMIQUES). */
  exportText(type) {
    return http.getText(`/xml/export?type=${encodeURIComponent(type)}`);
  },

  /** Raw XML of the sample document of a source. */
  sampleText(source) {
    return http.getText(`/xml/sample?source=${encodeURIComponent(source)}`);
  },

  /** Runs the scheduled scan now. @returns {Promise<ImportLog[]>} the entries it created */
  async declencherPlanifie() {
    return ImportLog.listFromXml(await http.post('/xml/import/declencher-planifie', null));
  },
};
