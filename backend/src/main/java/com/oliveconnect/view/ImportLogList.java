package com.oliveconnect.view;

import com.oliveconnect.model.ImportLog;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "importLogs")
@XmlAccessorType(XmlAccessType.FIELD)
public class ImportLogList {

    @XmlElement(name = "importLog")
    private List<ImportLog> importLogs = new ArrayList<>();

    public ImportLogList() {}

    public ImportLogList(List<ImportLog> importLogs) {
        this.importLogs = importLogs;
    }

    public List<ImportLog> getImportLogs() { return importLogs; }
    public void setImportLogs(List<ImportLog> importLogs) { this.importLogs = importLogs; }
}
