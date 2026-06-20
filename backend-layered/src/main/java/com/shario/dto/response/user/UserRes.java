package com.shario.dto.response.user;

import com.shario.entity.UserRole;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Public user profile response.
 */
public record UserRes(
    UUID id,
    String name,
    String email,
    String phone,
    UserRole role,
    String avatarUrl,
    boolean banned,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
}
