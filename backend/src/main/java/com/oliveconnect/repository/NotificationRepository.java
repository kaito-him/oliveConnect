package com.oliveconnect.repository;

import com.oliveconnect.model.Notification;
import com.oliveconnect.xml.XmlStore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
public class NotificationRepository extends XmlRepository<Notification> {

    public NotificationRepository(XmlStore store) {
        super(store, Notification.class);
    }

    public List<Notification> findByDestinataireId(String destinataireId) {
        return findAll().stream()
                .filter(n -> destinataireId != null && destinataireId.equals(n.getDestinataireId()))
                .collect(Collectors.toList());
    }
}
