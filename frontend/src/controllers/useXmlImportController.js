import { useCallback, useEffect, useRef, useState } from 'react';

import { xmlImportService } from '../services/xmlImportService.js';
import { useToast } from '../views/components/ui/Toast.jsx';
import { downloadText } from '../utils/download.js';
import { errorMessage } from '../utils/errorMessages.js';

const FILE_NAMES = { REFERENTIELS: 'referentiels.xml', DYNAMIQUES: 'dynamiques.xml' };

export function useXmlImportController() {
  const toast = useToast();
  // The toast API object changes on every render: keep it in a ref to keep callbacks stable.
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [source, setSource] = useState('REFERENTIELS');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [dryRun, setDryRun] = useState(false);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState(null);
  const [journal, setJournal] = useState([]);
  const [journalLoading, setJournalLoading] = useState(true);
  const [exporting, setExporting] = useState('');
  const [triggering, setTriggering] = useState(false);

  const loadJournal = useCallback(async () => {
    try {
      setJournal(await xmlImportService.journal());
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setJournalLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJournal();
  }, [loadJournal]);

  /** Reads a local .xml file into the text area. @returns {Promise<boolean>} */
  const readFile = useCallback((file) => {
    if (!file) return Promise.resolve(false);
    if (!file.name.toLowerCase().endsWith('.xml')) {
      toastRef.current.error('Seuls les fichiers .xml sont acceptés.');
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        setText(String(reader.result || ''));
        setFileName(file.name);
        setReport(null);
        resolve(true);
      };
      reader.onerror = () => {
        toastRef.current.error('Impossible de lire ce fichier.');
        resolve(false);
      };
      reader.readAsText(file, 'UTF-8');
    });
  }, []);

  const changeText = useCallback((value) => {
    setText(value);
    setFileName('');
  }, []);

  const loadSample = useCallback(async () => {
    try {
      setText(await xmlImportService.sampleText(source));
      setFileName('');
      setReport(null);
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    }
  }, [source]);

  const run = useCallback(async () => {
    if (!text.trim()) {
      toastRef.current.error('Choisissez un fichier ou collez un document XML.');
      return;
    }
    setRunning(true);
    setReport(null);
    try {
      const log = await xmlImportService.importer(source, text, dryRun);
      setReport(log);
      if (log.succes) {
        toastRef.current.success(dryRun ? 'Validation terminée : rien n\'a été écrit.' : 'Import terminé.');
      } else {
        toastRef.current.error('Document rejeté : aucune donnée n\'a été modifiée.');
      }
      await loadJournal();
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setRunning(false);
    }
  }, [source, text, dryRun, loadJournal]);

  const exportFile = useCallback(async (type) => {
    setExporting(type);
    try {
      downloadText(FILE_NAMES[type], await xmlImportService.exportText(type), 'application/xml');
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setExporting('');
    }
  }, []);

  const showEntry = useCallback(async (entry) => {
    try {
      setReport(await xmlImportService.journalEntry(entry.id));
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    }
  }, []);

  const declencher = useCallback(async () => {
    setTriggering(true);
    try {
      const created = await xmlImportService.declencherPlanifie();
      toastRef.current.info(
        created.length === 0
          ? 'Aucun fichier à importer dans le dossier de dépôt.'
          : `${created.length} fichier${created.length > 1 ? 's' : ''} traité${created.length > 1 ? 's' : ''}.`
      );
      await loadJournal();
    } catch (err) {
      toastRef.current.error(errorMessage(err));
    } finally {
      setTriggering(false);
    }
  }, [loadJournal]);

  return {
    source, setSource, text, changeText, fileName, dryRun, setDryRun, running, report,
    journal, journalLoading, exporting, triggering,
    readFile, loadSample, run, exportFile, showEntry, declencher,
  };
}
