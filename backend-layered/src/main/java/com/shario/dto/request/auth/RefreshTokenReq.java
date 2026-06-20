package com.shario.dto.request.auth;

import jakarta.validation.constraints.NotBlank;

/**
 * Refresh-token request payload.
 */
public record RefreshTokenReq(
    @NotBlank String refreshToken
) {
}
