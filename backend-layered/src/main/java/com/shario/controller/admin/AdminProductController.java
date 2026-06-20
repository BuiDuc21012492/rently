package com.shario.controller.admin;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.product.ProductDetailRes;
import com.shario.service.ProductService;
import java.util.Locale;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin product-moderation endpoints.
 */
@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController extends BaseController {

    private final ProductService productService;

    public AdminProductController(MessageSource messageSource, ProductService productService) {
        super(messageSource);
        this.productService = productService;
    }

    @org.springframework.web.bind.annotation.GetMapping
    public ResponseEntity<ApiRes<com.shario.dto.response.common.PaginatedRes<com.shario.dto.response.product.ProductSummaryRes>>> listAll(
        @org.springframework.web.bind.annotation.RequestParam(required = false) com.shario.entity.ProductStatus status,
        @org.springframework.web.bind.annotation.RequestParam(defaultValue = "0") int page,
        @org.springframework.web.bind.annotation.RequestParam(defaultValue = "12") int size,
        Locale locale
    ) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        return success(
            MessageKeys.PRODUCT_SEARCH_SUCCESS,
            productService.listAllForAdmin(status, pageable),
            locale
        );
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiRes<ProductDetailRes>> approve(@PathVariable UUID id, Locale locale) {
        return success(MessageKeys.PRODUCT_APPROVE_SUCCESS, productService.approve(id), locale);
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiRes<ProductDetailRes>> reject(@PathVariable UUID id, Locale locale) {
        return success(MessageKeys.PRODUCT_REJECT_SUCCESS, productService.reject(id), locale);
    }
}
