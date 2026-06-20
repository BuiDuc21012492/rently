package com.shario.dto.response.common;

/**
 * Standard API response envelope for every controller response.
 */
public record ApiRes<T>(
    boolean success,
    String message,
    T data
) {

    public static <T> ApiRes<T> ok(String message, T data) {
        return new ApiRes<>(true, message, data);
    }

    public static <T> ApiRes<T> fail(String message, T data) {
        return new ApiRes<>(false, message, data);
    }
}
