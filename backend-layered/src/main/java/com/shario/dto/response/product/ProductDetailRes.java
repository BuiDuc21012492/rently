package com.shario.dto.response.product;

import com.shario.entity.ProductStatus;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Detailed product response for product detail pages.
 */
public record ProductDetailRes(
    UUID id,
    String name,
    String description,
    BigDecimal pricePerDay,
    BigDecimal depositAmount,
    ProductStatus status,
    String address,
    CategoryRes category,
    UUID ownerId,
    String ownerName,
    java.time.OffsetDateTime createdAt,
    java.time.OffsetDateTime updatedAt,
    Double averageRating,
    String coverImageUrl,
    java.util.List<ProductImageRes> images
) {
    public ProductDetailRes(
        UUID id,
        String name,
        String description,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        ProductStatus status,
        String address,
        CategoryRes category,
        UUID ownerId,
        String ownerName,
        java.time.OffsetDateTime createdAt,
        java.time.OffsetDateTime updatedAt
    ) {
        this(id, name, description, pricePerDay, depositAmount, status, address, category, ownerId, ownerName, createdAt, updatedAt, 0.0, null, java.util.Collections.emptyList());
    }

    public ProductDetailRes(
        UUID id,
        String name,
        String description,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        ProductStatus status,
        String address,
        CategoryRes category,
        UUID ownerId,
        String ownerName,
        java.time.OffsetDateTime createdAt,
        java.time.OffsetDateTime updatedAt,
        Double averageRating
    ) {
        this(id, name, description, pricePerDay, depositAmount, status, address, category, ownerId, ownerName, createdAt, updatedAt, averageRating, null, java.util.Collections.emptyList());
    }
}
