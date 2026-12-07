package com.oliveconnect.common;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Dates {

    private Dates() {}

    public static String nowIso() {
        return LocalDateTime.now().withNano(0).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
    }

    public static String todayIso() {
        return LocalDate.now().toString();
    }

    public static LocalDate parseDate(String s) {
        return LocalDate.parse(s);
    }

    public static LocalDateTime parseDateTime(String s) {
        return LocalDateTime.parse(s, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
    }

    public static String plusHoursIso(String dateTimeIso, long hours) {
        return parseDateTime(dateTimeIso).plusHours(hours)
                .format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
    }
}
