package com.oliveconnect.service;

import com.oliveconnect.model.ImportLog;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.format.DateTimeFormatter;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Periodically scans the inbox directory for referentiels*.xml / dynamiques*.xml, imports each file
 * (origine PLANIFIE) and moves it to processed/ or rejected/, so a file is never imported twice.
 */
@Component
public class ImportScheduler {

    private static final Logger log = LoggerFactory.getLogger(ImportScheduler.class);

    private final XmlImportService importService;
    private final ReentrantLock running = new ReentrantLock();
    /** Files already imported in this process (guards the case where moving the file failed). */
    private final Set<String> handled = new HashSet<>();

    @Value("${oliveconnect.import.dir}")
    private String inboxDir;

    public ImportScheduler(XmlImportService importService) {
        this.importService = importService;
    }

    @PostConstruct
    void createDirectories() {
        try {
            Path inbox = Path.of(inboxDir);
            Files.createDirectories(inbox.resolve("processed"));
            Files.createDirectories(inbox.resolve("rejected"));
        } catch (IOException | RuntimeException e) {
            log.warn("Impossible de créer le dossier d'import {} : {}", inboxDir, e.getMessage());
        }
    }

    @Scheduled(cron = "${oliveconnect.import.cron}")
    public void scheduledScan() {
        scanNow();
    }

    /** Runs the scan of the configured inbox now. */
    public List<ImportLog> scanNow() {
        return scan(Path.of(inboxDir));
    }

    /** Scans {@code inbox}; returns the journal entries created (empty when a scan is already running). */
    public List<ImportLog> scan(Path inbox) {
        List<ImportLog> results = new ArrayList<>();
        if (!running.tryLock()) return results;
        try {
            Path processed = inbox.resolve("processed");
            Path rejected = inbox.resolve("rejected");
            Files.createDirectories(processed);
            Files.createDirectories(rejected);

            List<Path> files;
            try (Stream<Path> stream = Files.list(inbox)) {
                files = stream.filter(Files::isRegularFile)
                        .filter(p -> sourceOf(p) != null)
                        // referentials first: dynamic data refers to them
                        .sorted(Comparator.comparing((Path p) -> XmlImportService.REFERENTIELS.equals(sourceOf(p)) ? 0 : 1)
                                .thenComparing(p -> p.getFileName().toString()))
                        .collect(Collectors.toList());
            }
            for (Path file : files) {
                ImportLog entry = processFile(file, processed, rejected);
                if (entry != null) results.add(entry);
            }
        } catch (IOException e) {
            log.error("Échec du parcours du dossier d'import {}", inbox, e);
        } finally {
            running.unlock();
        }
        return results;
    }

    private ImportLog processFile(Path file, Path processed, Path rejected) {
        String name = file.getFileName().toString();
        String source = sourceOf(file);
        try {
            String fingerprint = file.toAbsolutePath() + "|" + Files.size(file) + "|" + Files.getLastModifiedTime(file);
            if (!handled.add(fingerprint)) return null;
        } catch (IOException e) {
            return null;
        }

        ImportLog entry;
        try {
            String xml = StandardCharsets.UTF_8.newDecoder()
                    .onMalformedInput(CodingErrorAction.REPORT)
                    .onUnmappableCharacter(CodingErrorAction.REPORT)
                    .decode(ByteBuffer.wrap(Files.readAllBytes(file)))
                    .toString();
            if (xml.startsWith("﻿")) xml = xml.substring(1);
            entry = importService.importer(source, xml, "PLANIFIE", name, false);
        } catch (IOException e) {
            entry = importService.journaliserEchec(source, "PLANIFIE", name,
                    "Fichier illisible (UTF-8 attendu) : " + e.getMessage());
        }

        Path folder = XmlImportService.SUCCES.equals(entry.getStatut()) ? processed : rejected;
        try {
            Files.move(file, uniqueTarget(folder, name));
        } catch (IOException e) {
            log.error("Impossible de déplacer {} vers {}", file, folder, e);
        }
        return entry;
    }

    private static Path uniqueTarget(Path folder, String name) {
        Path target = folder.resolve(name);
        if (!Files.exists(target)) return target;
        String stamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss-SSS"));
        int dot = name.lastIndexOf('.');
        String base = dot < 0 ? name : name.substring(0, dot);
        String ext = dot < 0 ? "" : name.substring(dot);
        return folder.resolve(base + "-" + stamp + ext);
    }

    /** REFERENTIELS / DYNAMIQUES from the file name, or null when the file is not an import file. */
    static String sourceOf(Path file) {
        String n = file.getFileName().toString().toLowerCase(Locale.ROOT);
        if (!n.endsWith(".xml")) return null;
        if (n.startsWith("referentiels")) return XmlImportService.REFERENTIELS;
        if (n.startsWith("dynamiques")) return XmlImportService.DYNAMIQUES;
        return null;
    }
}
