package com.shario.service;

import com.shario.dto.request.product.CreateProductReq;
import com.shario.dto.request.product.UpdateProductReq;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.product.ProductDetailRes;
import com.shario.dto.response.product.ProductSummaryRes;
import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

/**
 * Product listing and moderation use cases.
 */
public interface ProductService {

    ProductDetailRes create(String ownerEmail, CreateProductReq request);

    ProductDetailRes update(String ownerEmail, UUID productId, UpdateProductReq request);

    ProductDetailRes getById(UUID productId);

    PaginatedRes<ProductSummaryRes> search(
        String keyword,
        java.util.List<UUID> categoryIds,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Double rating,
        Double distance,
        Double latitude,
        Double longitude,
        Pageable pageable
    );

    ProductDetailRes approve(UUID productId);

    ProductDetailRes reject(UUID productId);

    java.util.List<ProductSummaryRes> getMyProducts(String ownerEmail);

    PaginatedRes<ProductSummaryRes> listAllForAdmin(com.shario.entity.ProductStatus status, org.springframework.data.domain.Pageable pageable);
}
