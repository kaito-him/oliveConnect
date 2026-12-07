package com.oliveconnect.repository;

import com.oliveconnect.model.ImportLog;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Repository
public class ImportLogRepository extends XmlRepository<ImportLog> {

    public ImportLogRepository(XmlStore store) {
        super(store, ImportLog.class);
    }

    /** Newest first (ties — same second — put the most recently stored first). */
    public List<ImportLog> findAllNewestFirst() {
        List<ImportLog> all = new ArrayList<>(findAll());
        Collections.reverse(all);
        all.sort(Comparator.comparing(ImportLog::getDate, Comparator.nullsLast(Comparator.<String>reverseOrder())));
        return all;
    }
}
