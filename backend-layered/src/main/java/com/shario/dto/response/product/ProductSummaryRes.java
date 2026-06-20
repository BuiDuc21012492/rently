package com.shario.dto.response.product;

import com.shario.entity.ProductStatus;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Lightweight product response for list views.
 */
public record ProductSummaryRes(
    UUID id,
    String name,
    BigDecimal pricePerDay,
    BigDecimal depositAmount,
    ProductStatus status,
    String address,
    CategoryRes category,
    UUID ownerId,
    String ownerName,
    Double averageRating,
    String coverImageUrl
) {
    public ProductSummaryRes(
        UUID id,
        String name,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        ProductStatus status,
        String address,
        CategoryRes category,
        UUID ownerId,
        String ownerName
    ) {
        this(id, name, pricePerDay, depositAmount, status, address, category, ownerId, ownerName, 0.0, null);
    }

    public ProductSummaryRes(
        UUID id,
        String name,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        ProductStatus status,
        String address,
        CategoryRes category,
        UUID ownerId,
        String ownerName,
        Double averageRating
    ) {
        this(id, name, pricePerDay, depositAmount, status, address, category, ownerId, ownerName, averageRating, null);
    }
}
