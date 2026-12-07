package com.oliveconnect.common;

import java.util.UUID;

public class Ids {

    private Ids() {}

    public static String newId() {
        return UUID.randomUUID().toString();
    }
}
