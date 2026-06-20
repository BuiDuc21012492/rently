package com.shario.dto.request.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Product creation request payload.
 */
public record CreateProductReq(
    @NotBlank @Size(max = 180) String name,
    @Size(max = 5000) String description,
    @NotNull @DecimalMin(value = "0.01") BigDecimal pricePerDay,
    @NotNull @DecimalMin(value = "0.00") BigDecimal depositAmount,
    @NotNull UUID categoryId,
    @NotBlank String address,
    Double latitude,
    Double longitude,
    java.util.List<ProductImageReq> images
) {
    public CreateProductReq(
        String name,
        String description,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        UUID categoryId,
        String address
    ) {
        this(name, description, pricePerDay, depositAmount, categoryId, address, null, null, java.util.Collections.emptyList());
    }

    public CreateProductReq(
        String name,
        String description,
        BigDecimal pricePerDay,
        BigDecimal depositAmount,
        UUID categoryId,
        String address,
        Double latitude,
        Double longitude
    ) {
        this(name, description, pricePerDay, depositAmount, categoryId, address, latitude, longitude, java.util.Collections.emptyList());
    }
}
