package com.shario.common.utils;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Date helpers for rental duration validation and calculation.
 */
public final class DateUtils {

    private DateUtils() {
    }

    public static boolean isDateRangeValid(LocalDate startDate, LocalDate endDate) {
        return startDate != null && endDate != null && !endDate.isBefore(startDate);
    }

    public static long calculateRentalDays(LocalDate startDate, LocalDate endDate) {
        return ChronoUnit.DAYS.between(startDate, endDate) + 1;
    }
}
