import React, { useRef, useState } from 'react';

import { useXmlImportController } from '../../controllers/useXmlImportController.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import FormField from '../components/ui/FormField.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import ImportJournal from '../components/xml/ImportJournal.jsx';
import ImportReport from '../components/xml/ImportReport.jsx';

export default function ImportXmlPage() {
  const c = useXmlImportController();
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);
  const reportRef = useRef(null);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    c.readFile(e.dataTransfer.files?.[0]);
  }

  function handleFile(e) {
    c.readFile(e.target.files?.[0]);
    e.target.value = ''; // allow choosing the same file again
  }

  function handleSelect(entry) {
    c.showEntry(entry).then(() => reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }

  return (
    <div className="stack">
      <PageHeader
        title="Import / export XML"
        subtitle="Chargez des référentiels ou des données dynamiques : le document est validé (XSD) puis écrit en une seule opération."
      />

      <div className="grid-2">
        <Card>
          <div className="stack">
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Importer</h2>

            <FormField label="Source">
              <select className="select" value={c.source} onChange={(e) => c.setSource(e.target.value)}>
                <option value="REFERENTIELS">Référentiels</option>
                <option value="DYNAMIQUES">Données dynamiques</option>
              </select>
            </FormField>

            <div
              className={`xml-drop${dragging ? ' is-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <p>Glissez un fichier .xml ici ou</p>
              <Button type="button" variant="secondary" style={{ minHeight: '44px' }} onClick={() => fileRef.current?.click()}>
                Choisir un fichier
              </Button>
              <input ref={fileRef} type="file" accept=".xml,application/xml,text/xml" onChange={handleFile} hidden aria-label="Fichier XML à importer" />
              {c.fileName && <p className="xml-file">Fichier chargé : {c.fileName}</p>}
            </div>

            <FormField label="Ou collez le document XML" hint="Le contenu du fichier chargé apparaît ici et reste modifiable.">
              <textarea
                className="textarea"
                rows={10}
                spellCheck={false}
                value={c.text}
                onChange={(e) => c.changeText(e.target.value)}
                style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 'var(--font-size-sm)' }}
              />
            </FormField>

            <label className="xml-check">
              <input type="checkbox" checked={c.dryRun} onChange={(e) => c.setDryRun(e.target.checked)} />
              Valider seulement (sans écrire)
            </label>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)' }}>
              <Button onClick={c.run} loading={c.running}>
                {c.running ? 'Import en cours…' : "Lancer l'import"}
              </Button>
              <Button variant="secondary" onClick={c.loadSample} disabled={c.running}>
                Charger l'exemple
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <div className="stack">
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Exporter</h2>
            <p>Téléchargez les données actuelles : le document généré peut être réimporté tel quel.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)' }}>
              <Button variant="secondary" loading={c.exporting === 'REFERENTIELS'} onClick={() => c.exportFile('REFERENTIELS')}>
                Télécharger referentiels.xml
              </Button>
              <Button variant="secondary" loading={c.exporting === 'DYNAMIQUES'} onClick={() => c.exportFile('DYNAMIQUES')}>
                Télécharger dynamiques.xml
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div ref={reportRef}>{c.report && <ImportReport report={c.report} />}</div>

      <Card>
        <div className="stack">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>Journal des imports</h2>
            <Button variant="secondary" loading={c.triggering} onClick={c.declencher}>
              Déclencher l'import planifié
            </Button>
          </div>
          <ImportJournal journal={c.journal} loading={c.journalLoading} onSelect={handleSelect} />
        </div>
      </Card>

      <style>{`
        .xml-drop {
          border: 2px dashed var(--c-border-strong); border-radius: var(--radius-xl); padding: var(--sp-8) var(--sp-5);
          display: flex; flex-direction: column; align-items: center; gap: var(--sp-3); text-align: center;
          background: var(--c-surface); transition: background-color var(--transition), border-color var(--transition);
        }
        .xml-drop::before {
          content: ''; width: 56px; height: 56px; background-color: var(--c-primary-soft);
          border: 2px solid var(--c-primary); border-radius: 0 100% 0 100%;
          background-repeat: no-repeat; background-position: center; background-size: 26px 26px;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A5E38' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 17V5'/%3E%3Cpath d='m6 11 6-6 6 6'/%3E%3Cpath d='M5 20h14'/%3E%3C/svg%3E");
        }
        .xml-drop:hover { background: var(--c-primary-soft); border-color: var(--c-primary-deep); }
        .xml-drop.is-over { background: var(--c-primary-soft); border-style: solid; border-color: var(--c-primary-deep); }
        .xml-file { font-weight: 700; font-size: var(--font-size-sm); }
        .xml-check { display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; font-weight: 600; cursor: pointer; }
        .xml-check input { width: 22px; height: 22px; }
      `}</style>
    </div>
  );
}
