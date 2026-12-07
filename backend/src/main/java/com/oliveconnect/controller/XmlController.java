package com.oliveconnect.controller;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.RequireRole;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.ImportLog;
import com.oliveconnect.service.ImportScheduler;
import com.oliveconnect.service.XmlExportService;
import com.oliveconnect.service.XmlImportService;
import com.oliveconnect.view.ImportLogList;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@RestController
@RequestMapping("/xml")
@RequireRole(Role.ADMINISTRATEUR)
public class XmlController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;
    private static final MediaType XML_UTF8 = new MediaType(MediaType.APPLICATION_XML, StandardCharsets.UTF_8);

    private final XmlImportService importService;
    private final XmlExportService exportService;
    private final ImportScheduler scheduler;

    public XmlController(XmlImportService importService, XmlExportService exportService, ImportScheduler scheduler) {
        this.importService = importService;
        this.exportService = exportService;
        this.scheduler = scheduler;
    }

    /** 200 + journal entry on success (rejected records are listed in it); 422 + the same body when the document is rejected. */
    @PostMapping(value = "/import", consumes = XML, produces = XML)
    public ResponseEntity<ImportLog> importer(@RequestParam String source,
                                              @RequestParam(defaultValue = "false") boolean dryRun,
                                              @RequestBody String xml) {
        ImportLog entry = importService.importer(checkSource(source), xml, "MANUEL", null, dryRun);
        HttpStatus status = XmlImportService.SUCCES.equals(entry.getStatut())
                ? HttpStatus.OK : HttpStatus.UNPROCESSABLE_ENTITY;
        return ResponseEntity.status(status).contentType(XML_UTF8).body(entry);
    }

    @GetMapping(value = "/imports", produces = XML)
    public ImportLogList journal() {
        return new ImportLogList(importService.journal());
    }

    @GetMapping(value = "/imports/{id}", produces = XML)
    public ImportLog journalEntry(@PathVariable String id) {
        return importService.journalEntry(id);
    }

    @GetMapping(value = "/export", produces = XML)
    public ResponseEntity<String> export(@RequestParam String type) {
        String normalized = checkSource(type);
        String filename = XmlImportService.REFERENTIELS.equals(normalized) ? "referentiels.xml" : "dynamiques.xml";
        return ResponseEntity.ok()
                .contentType(XML_UTF8)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(exportService.export(normalized));
    }

    /** Sample document of a source (used by the "Charger l'exemple" button). */
    @GetMapping(value = "/sample", produces = XML)
    public ResponseEntity<String> sample(@RequestParam String source) {
        String normalized = checkSource(source);
        String resource = XmlImportService.REFERENTIELS.equals(normalized)
                ? "/samples/referentiels-sample.xml" : "/samples/dynamiques-sample.xml";
        try (InputStream in = getClass().getResourceAsStream(resource)) {
            if (in == null) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Exemple introuvable");
            return ResponseEntity.ok().contentType(XML_UTF8)
                    .body(new String(in.readAllBytes(), StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new IllegalStateException("Lecture de l'exemple impossible", e);
        }
    }

    @PostMapping(value = "/import/declencher-planifie", produces = XML)
    public ImportLogList declencherPlanifie() {
        return new ImportLogList(scheduler.scanNow());
    }

    private static String checkSource(String value) {
        String s = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
        if (!XmlImportService.REFERENTIELS.equals(s) && !XmlImportService.DYNAMIQUES.equals(s)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDATION_ERROR",
                    "Source inconnue (REFERENTIELS ou DYNAMIQUES attendu)");
        }
        return s;
    }
}
