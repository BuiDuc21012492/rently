package com.shario.dto.response.auth;

import com.shario.dto.response.user.UserRes;

/**
 * Authentication response containing JWT tokens and user profile.
 */
public record AuthRes(
    String accessToken,
    String refreshToken,
    UserRes user
) {
}
