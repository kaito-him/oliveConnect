package com.oliveconnect.view;

import jakarta.xml.bind.annotation.*;

@XmlRootElement(name = "unread")
@XmlAccessorType(XmlAccessType.FIELD)
public class UnreadCount {

    private int count;

    public UnreadCount() {}

    public UnreadCount(int count) {
        this.count = count;
    }

    public int getCount() { return count; }
    public void setCount(int count) { this.count = count; }
}
