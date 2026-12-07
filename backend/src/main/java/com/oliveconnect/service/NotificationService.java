package com.oliveconnect.service;

import com.oliveconnect.common.ApiException;
import com.oliveconnect.common.Dates;
import com.oliveconnect.common.Role;
import com.oliveconnect.model.Notification;
import com.oliveconnect.repository.NotificationRepository;
import com.oliveconnect.repository.UtilisateurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ParametreService parametreService;

    public NotificationService(NotificationRepository notificationRepository,
                               UtilisateurRepository utilisateurRepository,
                               ParametreService parametreService) {
        this.notificationRepository = notificationRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.parametreService = parametreService;
    }

    public void notifyUser(String userId, String message, String priorite) {
        // APP notification
        persistNotification(userId, message, priorite, "APP");

        // Email/SMS if enabled
        var params = parametreService.get();
        if (params.isNotificationEmailActive()) {
            log.info("[EMAIL] → {} : {}", userId, message);
            persistNotification(userId, message, priorite, "EMAIL");
        }
        if (params.isNotificationSmsActive()) {
            log.info("[SMS] → {} : {}", userId, message);
            persistNotification(userId, message, priorite, "SMS");
        }
    }

    public void notifyRole(Role role, String message, String priorite) {
        List<com.oliveconnect.model.Utilisateur> targets =
                utilisateurRepository.findByRole(role.name());
        for (var user : targets) {
            if ("ACTIF".equals(user.getStatut())) {
                notifyUser(user.getId(), message, priorite);
            }
        }
    }

    // ── In-app notification centre (canal APP only, caller's notifications only) ──

    /** The user's in-app notifications, newest first. */
    public List<Notification> listForUser(String userId, boolean onlyUnread) {
        List<Notification> mine = new ArrayList<>(appNotificationsOf(userId));
        // Reverse first so that, within the same second, the most recently stored comes first.
        Collections.reverse(mine);
        return mine.stream()
                .filter(n -> !onlyUnread || !n.isLue())
                .sorted(Comparator.comparing(Notification::getDateEnvoi,
                        Comparator.nullsLast(Comparator.<String>reverseOrder())))
                .collect(Collectors.toList());
    }

    public int countUnread(String userId) {
        return (int) appNotificationsOf(userId).stream().filter(n -> !n.isLue()).count();
    }

    /** Marks one notification as read. 404 when it does not exist or is not the caller's. */
    public Notification markRead(String id, String userId) {
        Notification n = notificationRepository.findById(id)
                .filter(x -> userId != null && userId.equals(x.getDestinataireId()))
                .filter(x -> "APP".equals(x.getCanal()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Notification introuvable"));
        if (!n.isLue()) {
            n.setLue(true);
            notificationRepository.save(n);
        }
        return n;
    }

    public void markAllRead(String userId) {
        for (Notification n : appNotificationsOf(userId)) {
            if (!n.isLue()) {
                n.setLue(true);
                notificationRepository.save(n);
            }
        }
    }

    private List<Notification> appNotificationsOf(String userId) {
        return notificationRepository.findByDestinataireId(userId).stream()
                .filter(n -> "APP".equals(n.getCanal()))
                .collect(Collectors.toList());
    }

    private void persistNotification(String userId, String message,
                                     String priorite, String canal) {
        Notification n = new Notification();
        n.setDestinataireId(userId);
        n.setMessage(message);
        n.setPriorite(priorite);
        n.setDateEnvoi(Dates.nowIso());
        n.setLue(false);
        n.setCanal(canal);
        notificationRepository.save(n);
    }
}
