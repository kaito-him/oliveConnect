package com.oliveconnect.controller;

import com.oliveconnect.common.AuthContext;
import com.oliveconnect.model.Notification;
import com.oliveconnect.service.NotificationService;
import com.oliveconnect.view.NotificationList;
import com.oliveconnect.view.UnreadCount;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Notification centre of the current user: every authenticated user, only their own notifications. */
@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private static final String XML = MediaType.APPLICATION_XML_VALUE;

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping(produces = XML)
    public NotificationList list(@RequestParam(name = "nonLues", defaultValue = "false") boolean nonLues) {
        return new NotificationList(service.listForUser(AuthContext.current().getId(), nonLues));
    }

    @GetMapping(value = "/unread-count", produces = XML)
    public UnreadCount unreadCount() {
        return new UnreadCount(service.countUnread(AuthContext.current().getId()));
    }

    @PostMapping(value = "/{id}/lue", produces = XML)
    public Notification markRead(@PathVariable String id) {
        return service.markRead(id, AuthContext.current().getId());
    }

    @PostMapping(value = "/lire-tout", produces = XML)
    public ResponseEntity<Void> markAllRead() {
        service.markAllRead(AuthContext.current().getId());
        return ResponseEntity.noContent().build();
    }
}
