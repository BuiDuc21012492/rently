package com.shario.dto.response.review;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Product rental review response.
 */
public record ReviewRes(
    UUID id,
    UUID rentalId,
    Integer rating,
    String comment,
    OffsetDateTime createdAt
) {
}
