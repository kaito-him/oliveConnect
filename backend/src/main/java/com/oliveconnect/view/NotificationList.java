package com.oliveconnect.view;

import com.oliveconnect.model.Notification;
import jakarta.xml.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@XmlRootElement(name = "notifications")
@XmlAccessorType(XmlAccessType.FIELD)
public class NotificationList {

    @XmlElement(name = "notification")
    private List<Notification> notifications = new ArrayList<>();

    public NotificationList() {}

    public NotificationList(List<Notification> notifications) {
        this.notifications = notifications;
    }

    public List<Notification> getNotifications() { return notifications; }
    public void setNotifications(List<Notification> notifications) { this.notifications = notifications; }
}
