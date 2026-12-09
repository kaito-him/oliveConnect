package com.oliveconnect.repository;

import com.oliveconnect.xml.XmlStore;

import java.util.List;
import java.util.Optional;

public abstract class XmlRepository<T> {

    protected final XmlStore store;
    protected final Class<T> clazz;

    protected XmlRepository(XmlStore store, Class<T> clazz) {
        this.store = store;
        this.clazz = clazz;
    }

    public List<T> findAll() {
        return store.findAll(clazz);
    }

    public Optional<T> findById(Class<T> ignored, String id) {
        return store.findById(clazz, id);
    }

    public Optional<T> findById(String id) {
        return store.findById(clazz, id);
    }

    public T save(T entity) {
        return store.save(entity);
    }

    public void deleteById(String id) {
        store.deleteById(clazz, id);
    }
}
