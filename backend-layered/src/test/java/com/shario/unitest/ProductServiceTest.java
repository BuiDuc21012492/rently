package com.shario.unitest;

import com.shario.dto.request.product.CreateProductReq;
import com.shario.dto.response.product.ProductDetailRes;
import com.shario.entity.CategoryEntity;
import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import com.shario.entity.UserEntity;
import com.shario.repository.CategoryRepository;
import com.shario.repository.ProductRepository;
import com.shario.service.UserService;
import com.shario.service.impl.ProductServiceImpl;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Unit tests for product business rules.
 */
@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private UserService userService;

    private ProductServiceImpl productService;

    @BeforeEach
    void setUp() {
        productService = new ProductServiceImpl(productRepository, categoryRepository, userService);
    }

    @Test
    void createShouldPersistPendingProductOwnedByCurrentUser() {
        UUID ownerId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();
        UserEntity owner = new UserEntity();
        owner.setName("Owner");
        owner.setEmail("owner@example.com");
        ReflectionTestUtils.setField(owner, "id", ownerId);

        CategoryEntity category = new CategoryEntity();
        category.setName("Camera");
        category.setSlug("camera");
        ReflectionTestUtils.setField(category, "id", categoryId);

        ProductEntity saved = new ProductEntity();
        saved.setName("Sony A7");
        saved.setPricePerDay(BigDecimal.valueOf(200000));
        saved.setCategory(category);
        saved.setOwner(owner);
        saved.setAddress("Ho Chi Minh City");
        saved.setStatus(ProductStatus.PENDING);
        ReflectionTestUtils.setField(saved, "id", UUID.randomUUID());

        when(userService.getEntityByEmail("owner@example.com")).thenReturn(owner);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.save(any(ProductEntity.class))).thenReturn(saved);

        ProductDetailRes response = productService.create(
            "owner@example.com",
            new CreateProductReq("Sony A7", "Full-frame camera", BigDecimal.valueOf(200000), BigDecimal.ZERO, categoryId, "Ho Chi Minh City")
        );

        ArgumentCaptor<ProductEntity> captor = ArgumentCaptor.forClass(ProductEntity.class);
        org.mockito.Mockito.verify(productRepository).save(captor.capture());
        assertThat(captor.getValue().getStatus()).isEqualTo(ProductStatus.PENDING);
        assertThat(captor.getValue().getOwner().getId()).isEqualTo(ownerId);
        assertThat(response.status()).isEqualTo(ProductStatus.PENDING);
    }
}
