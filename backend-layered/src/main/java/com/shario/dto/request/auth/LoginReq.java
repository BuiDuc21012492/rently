package com.shario.dto.request.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Login request payload.
 */
public record LoginReq(
    @Email @NotBlank String email,
    @NotBlank String password
) {
}
