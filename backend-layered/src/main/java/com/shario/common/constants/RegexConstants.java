package com.shario.common.constants;

/**
 * Regex constants reused by request validation.
 */
public final class RegexConstants {

    public static final String PHONE = "^[0-9+\\-\\s]{8,30}$";
    public static final String PASSWORD = "^(?=.*[A-Za-z])(?=.*\\d).{8,}$";

    private RegexConstants() {
    }
}
