package com.shario.dto.request.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Request payload for a product image attachment.
 */
public record ProductImageReq(
    @NotBlank String imageUrl,
    @NotNull Integer displayOrder,
    @NotNull Boolean isCover
) {
}
