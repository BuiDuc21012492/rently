package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.common.constants.SystemConstants;
import com.shario.dto.request.product.CreateProductReq;
import com.shario.dto.request.product.UpdateProductReq;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.product.ProductDetailRes;
import com.shario.dto.response.product.ProductSummaryRes;
import com.shario.service.ProductService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.Locale;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Product listing endpoints.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController extends BaseController {

    private final ProductService productService;

    public ProductController(MessageSource messageSource, ProductService productService) {
        super(messageSource);
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<ApiRes<PaginatedRes<ProductSummaryRes>>> search(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) java.util.List<UUID> categoryIds,
        @RequestParam(required = false) BigDecimal minPrice,
        @RequestParam(required = false) BigDecimal maxPrice,
        @RequestParam(required = false) Double rating,
        @RequestParam(required = false) Double distance,
        @RequestParam(required = false) Double latitude,
        @RequestParam(required = false) Double longitude,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "" + SystemConstants.DEFAULT_PAGE_SIZE) int size,
        @RequestParam(required = false) String sort,
        Locale locale
    ) {
        org.springframework.data.domain.Sort sortOrder = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt");
        if (sort != null) {
            String s = sort.toLowerCase();
            if (s.contains("newest")) {
                sortOrder = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt");
            } else if (s.contains("price_asc") || s.contains("price-asc") || s.contains("lowtohigh") || s.contains("low_to_high")) {
                sortOrder = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "pricePerDay");
            } else if (s.contains("price_desc") || s.contains("price-desc") || s.contains("hightolow") || s.contains("high_to_low")) {
                sortOrder = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "pricePerDay");
            } else if (s.contains("rating")) {
                sortOrder = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "averageRating");
            }
        }
        Pageable pageable = PageRequest.of(page, Math.min(size, SystemConstants.MAX_PAGE_SIZE), sortOrder);
        return success(
            MessageKeys.PRODUCT_SEARCH_SUCCESS,
            productService.search(keyword, categoryIds, minPrice, maxPrice, rating, distance, latitude, longitude, pageable),
            locale
        );
    }

    @GetMapping("/my")
    public ResponseEntity<ApiRes<java.util.List<ProductSummaryRes>>> getMyProducts(
        Principal principal,
        Locale locale
    ) {
        return success(
            MessageKeys.PRODUCT_SEARCH_SUCCESS,
            productService.getMyProducts(principal.getName()),
            locale
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiRes<ProductDetailRes>> getById(@PathVariable UUID id, Locale locale) {
        return success(MessageKeys.PRODUCT_DETAIL_SUCCESS, productService.getById(id), locale);
    }

    @PostMapping
    public ResponseEntity<ApiRes<ProductDetailRes>> create(
        Principal principal,
        @Valid @RequestBody CreateProductReq request,
        Locale locale
    ) {
        return success(MessageKeys.PRODUCT_CREATE_SUCCESS, productService.create(principal.getName(), request), locale);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiRes<ProductDetailRes>> update(
        Principal principal,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateProductReq request,
        Locale locale
    ) {
        return success(MessageKeys.PRODUCT_UPDATE_SUCCESS, productService.update(principal.getName(), id, request), locale);
    }
}
