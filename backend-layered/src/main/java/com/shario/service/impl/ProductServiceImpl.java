package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.request.product.CreateProductReq;
import com.shario.dto.request.product.ProductImageReq;
import com.shario.dto.request.product.UpdateProductReq;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.product.CategoryRes;
import com.shario.dto.response.product.ProductDetailRes;
import com.shario.dto.response.product.ProductImageRes;
import com.shario.dto.response.product.ProductSummaryRes;
import com.shario.entity.ProductImageEntity;
import com.shario.entity.CategoryEntity;
import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import com.shario.entity.UserEntity;
import com.shario.repository.CategoryRepository;
import com.shario.repository.ProductRepository;
import com.shario.service.ProductService;
import com.shario.service.UserService;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Product service implementation.
 */
@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserService userService;

    public ProductServiceImpl(
        ProductRepository productRepository,
        CategoryRepository categoryRepository,
        UserService userService
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userService = userService;
    }

    @Override
    @Transactional
    public ProductDetailRes create(String ownerEmail, CreateProductReq request) {
        UserEntity owner = userService.getEntityByEmail(ownerEmail);
        CategoryEntity category = getCategory(request.categoryId());

        ProductEntity product = new ProductEntity();
        product.setName(request.name());
        product.setDescription(request.description());
        product.setPricePerDay(request.pricePerDay());
        product.setDepositAmount(request.depositAmount());
        product.setCategory(category);
        product.setAddress(request.address());
        Double lat = request.latitude();
        Double lng = request.longitude();
        if (lat == null || lng == null) {
            String addr = request.address().toLowerCase();
            if (addr.contains("hn") || addr.contains("hà nội") || addr.contains("hanoi")) {
                lat = 21.0285;
                lng = 105.8542;
            } else {
                lat = 10.7626;
                lng = 106.6602;
            }
        }
        product.setLatitude(lat);
        product.setLongitude(lng);
        product.setOwner(owner);
        product.setStatus(ProductStatus.PENDING);

        if (request.images() != null) {
            for (ProductImageReq imgReq : request.images()) {
                ProductImageEntity img = new ProductImageEntity();
                img.setProduct(product);
                img.setImageUrl(imgReq.imageUrl());
                img.setDisplayOrder(imgReq.displayOrder());
                img.setCover(imgReq.isCover());
                product.getImages().add(img);
            }
        }

        return toDetail(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductDetailRes update(String ownerEmail, UUID productId, UpdateProductReq request) {
        UserEntity owner = userService.getEntityByEmail(ownerEmail);
        ProductEntity product = getProduct(productId);
        if (!product.getOwner().getId().equals(owner.getId())) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        product.setName(request.name());
        product.setDescription(request.description());
        product.setPricePerDay(request.pricePerDay());
        product.setDepositAmount(request.depositAmount());
        product.setCategory(getCategory(request.categoryId()));
        product.setAddress(request.address());
        Double lat = request.latitude();
        Double lng = request.longitude();
        if (lat == null || lng == null) {
            String addr = request.address().toLowerCase();
            if (addr.contains("hn") || addr.contains("hà nội") || addr.contains("hanoi")) {
                lat = 21.0285;
                lng = 105.8542;
            } else {
                lat = 10.7626;
                lng = 106.6602;
            }
        }
        product.setLatitude(lat);
        product.setLongitude(lng);
        product.setStatus(ProductStatus.PENDING);

        product.getImages().clear();
        if (request.images() != null) {
            for (ProductImageReq imgReq : request.images()) {
                ProductImageEntity img = new ProductImageEntity();
                img.setProduct(product);
                img.setImageUrl(imgReq.imageUrl());
                img.setDisplayOrder(imgReq.displayOrder());
                img.setCover(imgReq.isCover());
                product.getImages().add(img);
            }
        }

        return toDetail(productRepository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDetailRes getById(UUID productId) {
        ProductEntity product = getProduct(productId);
        if (product.getStatus() != ProductStatus.APPROVED) {
            throw new CustomBusinessException(ErrorCodes.PRODUCT_UNAVAILABLE);
        }
        return toDetail(product);
    }

    @Override
    @Transactional(readOnly = true)
    public PaginatedRes<ProductSummaryRes> search(
        String keyword,
        List<UUID> categoryIds,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Double rating,
        Double distance,
        Double latitude,
        Double longitude,
        Pageable pageable
    ) {
        Page<ProductEntity> page = productRepository.findAll(
            com.shario.specification.ProductSpecification.filter(
                keyword,
                categoryIds,
                minPrice,
                maxPrice,
                rating,
                distance,
                latitude,
                longitude
            ),
            pageable
        );
        return new PaginatedRes<>(
            page.stream().map(this::toSummary).toList(),
            page.getNumber(),
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages()
        );
    }

    @Override
    @Transactional
    public ProductDetailRes approve(UUID productId) {
        ProductEntity product = getProduct(productId);
        product.setStatus(ProductStatus.APPROVED);
        return toDetail(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductDetailRes reject(UUID productId) {
        ProductEntity product = getProduct(productId);
        product.setStatus(ProductStatus.REJECTED);
        return toDetail(productRepository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductSummaryRes> getMyProducts(String ownerEmail) {
        return productRepository.findByOwnerEmailOrderByCreatedAtDesc(ownerEmail)
            .stream()
            .map(this::toSummary)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PaginatedRes<ProductSummaryRes> listAllForAdmin(ProductStatus status, Pageable pageable) {
        Page<ProductEntity> page;
        if (status != null) {
            page = productRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        } else {
            page = productRepository.findAll(pageable);
        }
        return new PaginatedRes<>(
            page.stream().map(this::toSummary).toList(),
            page.getNumber(),
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages()
        );
    }

    private ProductEntity getProduct(UUID productId) {
        return productRepository.findById(productId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.PRODUCT_NOT_FOUND));
    }

    private CategoryEntity getCategory(UUID categoryId) {
        return categoryRepository.findById(categoryId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.PRODUCT_NOT_FOUND));
    }



    private String getCoverImageUrl(ProductEntity product) {
        if (product.getImages() == null || product.getImages().isEmpty()) {
            return null;
        }
        return product.getImages().stream()
            .filter(ProductImageEntity::isCover)
            .map(ProductImageEntity::getImageUrl)
            .findFirst()
            .orElse(product.getImages().get(0).getImageUrl());
    }

    private ProductSummaryRes toSummary(ProductEntity product) {
        return new ProductSummaryRes(
            product.getId(),
            product.getName(),
            product.getPricePerDay(),
            product.getDepositAmount(),
            product.getStatus(),
            product.getAddress(),
            toCategory(product.getCategory()),
            product.getOwner().getId(),
            product.getOwner().getName(),
            product.getAverageRating() != null ? product.getAverageRating() : 0.0,
            getCoverImageUrl(product)
        );
    }

    private ProductDetailRes toDetail(ProductEntity product) {
        List<ProductImageRes> imageResList = java.util.Collections.emptyList();
        if (product.getImages() != null) {
            imageResList = product.getImages().stream()
                .map(img -> new ProductImageRes(img.getId(), img.getImageUrl(), img.getDisplayOrder(), img.isCover()))
                .toList();
        }
        return new ProductDetailRes(
            product.getId(),
            product.getName(),
            product.getDescription(),
            product.getPricePerDay(),
            product.getDepositAmount(),
            product.getStatus(),
            product.getAddress(),
            toCategory(product.getCategory()),
            product.getOwner().getId(),
            product.getOwner().getName(),
            product.getCreatedAt(),
            product.getUpdatedAt(),
            product.getAverageRating() != null ? product.getAverageRating() : 0.0,
            getCoverImageUrl(product),
            imageResList
        );
    }

    private CategoryRes toCategory(CategoryEntity category) {
        return new CategoryRes(category.getId(), category.getName(), category.getSlug(), category.getIconUrl());
    }
}
