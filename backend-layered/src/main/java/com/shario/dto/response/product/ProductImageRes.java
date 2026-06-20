package com.shario.dto.response.product;

import java.util.UUID;

/**
 * Product image detail payload.
 */
public record ProductImageRes(
    UUID id,
    String imageUrl,
    int displayOrder,
    boolean isCover
) {
}
