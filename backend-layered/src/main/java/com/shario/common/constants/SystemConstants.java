package com.shario.common.constants;

import java.util.List;

/**
 * Shared platform-level constants.
 */
public final class SystemConstants {

    public static final int DEFAULT_PAGE_SIZE = 12;
    public static final int MAX_PAGE_SIZE = 100;
    public static final List<String> PUBLIC_ENDPOINTS = List.of(
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/refresh",
        "/swagger-ui/**",
        "/swagger-ui.html",
        "/v3/api-docs/**"
    );

    private SystemConstants() {
    }
}
