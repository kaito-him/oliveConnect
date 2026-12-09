package com.oliveconnect.xml;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Ids;
import jakarta.xml.bind.annotation.XmlAttribute;
import org.basex.core.Context;
import org.basex.core.cmd.XQuery;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import java.util.function.Consumer;

/**
 * XML persistence layer backed by BaseX embedded.
 *
 * Uses XQuery commands (not QueryProcessor) so they run against the already-pinned
 * database context, avoiding OverlappingFileLockException.
 *
 * Storage layout: one document per collection "<plural>.xml" under "oliveconnect" DB.
 * Root element = collection name, children = entities.
 */
@Component
public class XmlStore {

    private static final Logger log = LoggerFactory.getLogger(XmlStore.class);
    static final String DB = "oliveconnect";

    private final Context context;
    private final XmlMapper xmlMapper;
    private final XsdValidator xsdValidator;
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();

    // Track which collection documents have been ensured (in-process cache)
    private final java.util.Set<String> ensuredDocs =
            java.util.Collections.synchronizedSet(new java.util.HashSet<>());

    public XmlStore(Context context, XmlMapper xmlMapper, XsdValidator xsdValidator) {
        this.context = context;
        this.xmlMapper = xmlMapper;
        this.xsdValidator = xsdValidator;
    }

    // ── Collection metadata ──────────────────────────────────────────────────

    private Collection getCollection(Class<?> clazz) {
        Collection ann = clazz.getAnnotation(Collection.class);
        if (ann == null) throw new IllegalArgumentException(
                "Classe sans @Collection : " + clazz.getName());
        return ann;
    }

    // ── ID reflection ────────────────────────────────────────────────────────

    String getId(Object entity) {
        for (Field f : getAllFields(entity.getClass())) {
            if (f.isAnnotationPresent(XmlAttribute.class) && "id".equals(f.getName())) {
                f.setAccessible(true);
                try {
                    return (String) f.get(entity);
                } catch (IllegalAccessException e) {
                    throw new RuntimeException(e);
                }
            }
        }
        throw new IllegalStateException("Pas de champ @XmlAttribute id sur " + entity.getClass());
    }

    void setId(Object entity, String id) {
        for (Field f : getAllFields(entity.getClass())) {
            if (f.isAnnotationPresent(XmlAttribute.class) && "id".equals(f.getName())) {
                f.setAccessible(true);
                try {
                    f.set(entity, id);
                    return;
                } catch (IllegalAccessException e) {
                    throw new RuntimeException(e);
                }
            }
        }
        throw new IllegalStateException("Pas de champ @XmlAttribute id sur " + entity.getClass());
    }

    private List<Field> getAllFields(Class<?> clazz) {
        List<Field> fields = new ArrayList<>();
        Class<?> current = clazz;
        while (current != null && current != Object.class) {
            fields.addAll(Arrays.asList(current.getDeclaredFields()));
            current = current.getSuperclass();
        }
        return fields;
    }

    // ── Ensure doc exists ────────────────────────────────────────────────────

    void ensureDocument(String collectionName) {
        if (ensuredDocs.contains(collectionName)) return;
        String docName = collectionName + ".xml";
        try {
            String exists = new XQuery(
                    "db:exists('" + DB + "', '" + docName + "')").execute(context);
            if (!"true".equals(exists.trim())) {
                new XQuery(
                        "db:put('" + DB + "', <" + collectionName + "/>, '" + docName + "')")
                        .execute(context);
            }
            ensuredDocs.add(collectionName);
        } catch (Exception e) {
            throw new RuntimeException("Erreur d'initialisation du document " + docName, e);
        }
    }

    // ── CRUD ─────────────────────────────────────────────────────────────────

    public <T> List<T> findAll(Class<T> clazz) {
        Collection ann = getCollection(clazz);
        lock.readLock().lock();
        try {
            ensureDocument(ann.name());
            String docName = ann.name() + ".xml";
            String query =
                "for $item in db:get('" + DB + "', '" + docName + "')/*/* " +
                "return serialize($item, map{'indent':false(),'omit-xml-declaration':true()})";
            String raw = new XQuery(query).execute(context);
            List<T> result = new ArrayList<>();
            if (raw == null || raw.isBlank()) return result;
            // Each item is separated by newline in XQuery result
            for (String part : splitSerializedItems(raw)) {
                if (!part.isBlank()) {
                    try {
                        result.add(xmlMapper.fromXml(part.trim(), clazz));
                    } catch (Exception e) {
                        log.warn("Impossible de désérialiser un élément : {}", e.getMessage());
                    }
                }
            }
            return result;
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erreur findAll pour " + clazz.getSimpleName(), e);
        } finally {
            lock.readLock().unlock();
        }
    }

    public <T> Optional<T> findById(Class<T> clazz, String id) {
        Collection ann = getCollection(clazz);
        lock.readLock().lock();
        try {
            ensureDocument(ann.name());
            String docName = ann.name() + ".xml";
            String query =
                "let $e := db:get('" + DB + "', '" + docName + "')//*[@id='" + esc(id) + "'] " +
                "return if ($e) then " +
                "  serialize($e, map{'indent':false(),'omit-xml-declaration':true()}) " +
                "else ''";
            String xmlStr = new XQuery(query).execute(context).trim();
            if (xmlStr.isEmpty()) return Optional.empty();
            return Optional.of(xmlMapper.fromXml(xmlStr, clazz));
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erreur findById pour " + clazz.getSimpleName(), e);
        } finally {
            lock.readLock().unlock();
        }
    }

    public <T> T save(T entity) {
        Collection ann = getCollection(entity.getClass());
        // Assign id if null
        String id = getId(entity);
        if (id == null || id.isBlank()) {
            setId(entity, Ids.newId());
        }
        // Validate against XSD
        String xml = xmlMapper.toXml(entity);
        xsdValidator.validate(xml, ann.xsd());

        lock.writeLock().lock();
        try {
            ensureDocument(ann.name());
            executeSave(ann.name(), getId(entity), xml);
            return entity;
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erreur save pour " + entity.getClass().getSimpleName(), e);
        } finally {
            lock.writeLock().unlock();
        }
    }

    void executeSave(String collectionName, String entityId, String xml) throws Exception {
        String docName = collectionName + ".xml";
        // Use XQuery variable binding to pass the XML string safely
        String query =
            "declare variable $eid as xs:string external; " +
            "declare variable $xmlStr as xs:string external; " +
            "let $newNode := parse-xml($xmlStr)/* " +
            "let $doc := db:get('" + DB + "', '" + docName + "') " +
            "let $existing := $doc//*[@id = $eid] " +
            "return if ($existing) " +
            "then replace node $existing with $newNode " +
            "else insert node $newNode into $doc/*";
        new XQuery(query)
                .bind("eid", entityId)
                .bind("xmlStr", xml)
                .execute(context);
    }

    public void deleteById(Class<?> clazz, String id) {
        Collection ann = getCollection(clazz);
        lock.writeLock().lock();
        try {
            ensureDocument(ann.name());
            String docName = ann.name() + ".xml";
            String query =
                "declare variable $eid as xs:string external; " +
                "let $node := db:get('" + DB + "', '" + docName + "')//*[@id = $eid] " +
                "return if ($node) then delete node $node else ()";
            new XQuery(query).bind("eid", id).execute(context);
        } catch (Exception e) {
            throw new RuntimeException("Erreur deleteById pour " + clazz.getSimpleName(), e);
        } finally {
            lock.writeLock().unlock();
        }
    }

    // ── Atomic batch ─────────────────────────────────────────────────────────

    public void atomically(Consumer<Batch> operations) {
        Batch batch = new Batch(this, xmlMapper, xsdValidator);
        operations.accept(batch);
        // Validate ALL before executing (throws if any fails, nothing has been written)
        batch.validateAll();
        // Execute all within write lock
        lock.writeLock().lock();
        try {
            batch.executeAll(context);
        } catch (Exception e) {
            if (e instanceof ApiException ae) throw ae;
            throw new RuntimeException("Erreur atomically", e);
        } finally {
            lock.writeLock().unlock();
        }
    }

    // ── Standalone documents ──────────────────────────────────────────────────

    public void putDocument(String path, String xml, String xsdName) {
        if (xsdName != null) {
            xsdValidator.validate(xml, xsdName);
        }
        lock.writeLock().lock();
        try {
            String query =
                "declare variable $xmlStr as xs:string external; " +
                "declare variable $path as xs:string external; " +
                "db:put('" + DB + "', parse-xml($xmlStr), $path)";
            new XQuery(query)
                    .bind("xmlStr", xml)
                    .bind("path", path)
                    .execute(context);
        } catch (Exception e) {
            throw new RuntimeException("Erreur putDocument " + path, e);
        } finally {
            lock.writeLock().unlock();
        }
    }

    public Optional<String> getDocument(String path) {
        lock.readLock().lock();
        try {
            String query =
                "declare variable $path as xs:string external; " +
                "if (db:exists('" + DB + "', $path)) then " +
                "  serialize(db:get('" + DB + "', $path), " +
                "            map{'indent':false(),'omit-xml-declaration':true()}) " +
                "else ''";
            String result = new XQuery(query).bind("path", path).execute(context).trim();
            if (result.isEmpty()) return Optional.empty();
            return Optional.of(result);
        } catch (Exception e) {
            throw new RuntimeException("Erreur getDocument " + path, e);
        } finally {
            lock.readLock().unlock();
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /** Escape a value for embedding in an XQuery string literal. */
    String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("'", "&apos;");
    }

    /**
     * Split the XQuery result of a "for ... return serialize(...)" query.
     * Each item is separated by a newline in the default BaseX output.
     * However, serialized XML may itself contain newlines, so we split
     * by scanning for root-element boundaries instead.
     */
    private List<String> splitSerializedItems(String raw) {
        List<String> items = new ArrayList<>();
        int i = 0;
        while (i < raw.length()) {
            // Skip whitespace between items
            while (i < raw.length() && Character.isWhitespace(raw.charAt(i))) i++;
            if (i >= raw.length()) break;
            if (raw.charAt(i) != '<') { i++; continue; }
            // Find the matching end of this top-level element
            int start = i;
            int depth = 0;
            while (i < raw.length()) {
                char c = raw.charAt(i);
                if (c == '<') {
                    if (i + 1 < raw.length() && raw.charAt(i + 1) == '/') {
                        // closing tag
                        int end = raw.indexOf('>', i);
                        if (end < 0) { i++; continue; }
                        depth--;
                        i = end + 1;
                        if (depth == 0) {
                            items.add(raw.substring(start, i));
                            break;
                        }
                    } else if (i + 1 < raw.length() && raw.charAt(i + 1) == '!') {
                        // comment or CDATA - skip
                        int end = raw.indexOf('>', i);
                        if (end < 0) { i++; continue; }
                        i = end + 1;
                    } else {
                        // opening or self-closing tag
                        int end = raw.indexOf('>', i);
                        if (end < 0) { i++; continue; }
                        boolean selfClose = raw.charAt(end - 1) == '/';
                        if (selfClose) {
                            if (depth == 0) {
                                items.add(raw.substring(start, end + 1));
                                i = end + 1;
                                break;
                            }
                            i = end + 1;
                        } else {
                            depth++;
                            i = end + 1;
                        }
                    }
                } else {
                    i++;
                }
            }
        }
        return items;
    }

    // ── Batch class ───────────────────────────────────────────────────────────

    public static class Batch {
        private final List<BatchOp> ops = new ArrayList<>();
        private final XmlStore store;
        private final XmlMapper xmlMapper;
        private final XsdValidator xsdValidator;

        Batch(XmlStore store, XmlMapper xmlMapper, XsdValidator xsdValidator) {
            this.store = store;
            this.xmlMapper = xmlMapper;
            this.xsdValidator = xsdValidator;
        }

        public <T> void save(T entity) {
            Collection ann = entity.getClass().getAnnotation(Collection.class);
            if (ann == null) throw new IllegalArgumentException(
                    "Pas de @Collection sur " + entity.getClass());
            String id = store.getId(entity);
            if (id == null || id.isBlank()) {
                store.setId(entity, Ids.newId());
            }
            ops.add(new BatchOp(BatchOp.Type.SAVE, entity, null, null));
        }

        public void delete(Class<?> clazz, String id) {
            ops.add(new BatchOp(BatchOp.Type.DELETE, null, clazz, id));
        }

        /** Validate all; throws ApiException on first failure. Nothing is written. */
        void validateAll() {
            for (BatchOp op : ops) {
                if (op.type == BatchOp.Type.SAVE) {
                    Collection ann = op.entity.getClass().getAnnotation(Collection.class);
                    String xml = xmlMapper.toXml(op.entity);
                    xsdValidator.validate(xml, ann.xsd()); // throws ApiException if invalid
                    op.serialized = xml;
                }
            }
        }

        void executeAll(Context context) throws Exception {
            for (BatchOp op : ops) {
                if (op.type == BatchOp.Type.SAVE) {
                    Collection ann = op.entity.getClass().getAnnotation(Collection.class);
                    store.ensureDocument(ann.name());
                    store.executeSave(ann.name(), store.getId(op.entity), op.serialized);
                } else {
                    Collection ann = op.deleteClass.getAnnotation(Collection.class);
                    if (ann == null) throw new IllegalArgumentException(
                            "Pas de @Collection sur " + op.deleteClass);
                    store.ensureDocument(ann.name());
                    String docName = ann.name() + ".xml";
                    String query =
                        "declare variable $eid as xs:string external; " +
                        "let $node := db:get('" + DB + "', '" + docName + "')//*[@id = $eid] " +
                        "return if ($node) then delete node $node else ()";
                    new XQuery(query).bind("eid", op.deleteId).execute(context);
                }
            }
        }
    }

    private static class BatchOp {
        enum Type { SAVE, DELETE }
        Type type;
        Object entity;
        Class<?> deleteClass;
        String deleteId;
        String serialized;

        BatchOp(Type type, Object entity, Class<?> deleteClass, String deleteId) {
            this.type = type;
            this.entity = entity;
            this.deleteClass = deleteClass;
            this.deleteId = deleteId;
        }
    }
}
