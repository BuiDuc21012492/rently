package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.product.CategoryRes;
import com.shario.entity.ProductStatus;
import com.shario.repository.CategoryRepository;
import com.shario.repository.ProductRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints for retrieving product categories.
 */
@RestController
@RequestMapping("/api/categories")
public class CategoryController extends BaseController {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryController(
        MessageSource messageSource,
        CategoryRepository categoryRepository,
        ProductRepository productRepository
    ) {
        super(messageSource);
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @GetMapping
    public ResponseEntity<ApiRes<List<CategoryRes>>> list(Locale locale) {
        List<Object[]> counts = productRepository.countProductsGroupedByCategory(ProductStatus.APPROVED);
        Map<UUID, Long> countMap = new HashMap<>();
        for (Object[] row : counts) {
            if (row[0] != null) {
                countMap.put((UUID) row[0], (Long) row[1]);
            }
        }

        List<CategoryRes> categories = categoryRepository.findAll().stream()
            .map(cat -> new CategoryRes(
                cat.getId(),
                cat.getName(),
                cat.getSlug(),
                cat.getIconUrl(),
                countMap.getOrDefault(cat.getId(), 0L)
            ))
            .toList();
        return success(MessageKeys.PRODUCT_SEARCH_SUCCESS, categories, locale);
    }
}
