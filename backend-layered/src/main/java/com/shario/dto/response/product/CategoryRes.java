package com.shario.dto.response.product;

import java.util.UUID;

/**
 * Product category response.
 */
public record CategoryRes(
    UUID id,
    String name,
    String slug,
    String iconUrl,
    Long productCount
) {
    public CategoryRes(UUID id, String name, String slug, String iconUrl) {
        this(id, name, slug, iconUrl, null);
    }
}
