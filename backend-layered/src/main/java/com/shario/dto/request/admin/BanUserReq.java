package com.shario.dto.request.admin;

import jakarta.validation.constraints.NotNull;

/**
 * Admin request payload for changing a user's ban state.
 */
public record BanUserReq(
    @NotNull Boolean banned
) {
}
