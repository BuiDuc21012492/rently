package com.shario.unitest;

import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.request.rental.CreateRentalReq;
import com.shario.dto.response.rental.RentalRes;
import com.shario.entity.CategoryEntity;
import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import com.shario.entity.UserEntity;
import com.shario.repository.ProductRepository;
import com.shario.repository.RentalRepository;
import com.shario.repository.DepreciationAssessmentRepository;
import com.shario.repository.DisputeRepository;
import com.shario.repository.AdminDecisionRepository;
import com.shario.service.UserService;
import com.shario.service.impl.RentalServiceImpl;
import com.shario.payment.repository.AuditTrailRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

/**
 * Unit tests for rental business rules.
 */
@ExtendWith(MockitoExtension.class)
class RentalServiceTest {

    @Mock
    private RentalRepository rentalRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserService userService;

    @Mock
    private AuditTrailRepository auditTrailRepository;

    @Mock
    private DepreciationAssessmentRepository depreciationAssessmentRepository;

    @Mock
    private DisputeRepository disputeRepository;

    @Mock
    private AdminDecisionRepository adminDecisionRepository;

    private RentalServiceImpl rentalService;

    @BeforeEach
    void setUp() {
        rentalService = new RentalServiceImpl(
            rentalRepository,
            productRepository,
            userService,
            auditTrailRepository,
            depreciationAssessmentRepository,
            disputeRepository,
            adminDecisionRepository
        );
    }

    @Test
    void createShouldCalculateInclusiveRentalDays() {
        UUID productId = UUID.randomUUID();
        UserEntity owner = user("owner@example.com");
        UserEntity renter = user("renter@example.com");
        ProductEntity product = approvedProduct(productId, owner);

        when(userService.getEntityByEmail("renter@example.com")).thenReturn(renter);
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(rentalRepository.existsDateConflict(eq(productId), any(), any(), anyCollection())).thenReturn(false);
        when(rentalRepository.save(any(RentalEntity.class))).thenAnswer(invocation -> {
            RentalEntity rental = invocation.getArgument(0);
            ReflectionTestUtils.setField(rental, "id", UUID.randomUUID());
            return rental;
        });

        RentalRes response = rentalService.create(
            "renter@example.com",
            new CreateRentalReq(productId, LocalDate.of(2026, 6, 17), LocalDate.of(2026, 6, 19))
        );

        assertThat(response.totalPrice()).isEqualByComparingTo(BigDecimal.valueOf(300000));
        assertThat(response.status()).isEqualTo(RentalStatus.CREATED);
    }

    @Test
    void createShouldRejectDateConflict() {
        UUID productId = UUID.randomUUID();
        UserEntity owner = user("owner@example.com");
        UserEntity renter = user("renter@example.com");
        ProductEntity product = approvedProduct(productId, owner);

        when(userService.getEntityByEmail("renter@example.com")).thenReturn(renter);
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(rentalRepository.existsDateConflict(eq(productId), any(), any(), anyCollection())).thenReturn(true);

        assertThatThrownBy(() -> rentalService.create(
            "renter@example.com",
            new CreateRentalReq(productId, LocalDate.of(2026, 6, 17), LocalDate.of(2026, 6, 19))
        )).isInstanceOf(CustomBusinessException.class);
    }

    private UserEntity user(String email) {
        UserEntity user = new UserEntity();
        user.setName(email);
        user.setEmail(email);
        ReflectionTestUtils.setField(user, "id", UUID.randomUUID());
        return user;
    }

    private ProductEntity approvedProduct(UUID productId, UserEntity owner) {
        CategoryEntity category = new CategoryEntity();
        category.setName("Camera");
        category.setSlug("camera");
        ReflectionTestUtils.setField(category, "id", UUID.randomUUID());

        ProductEntity product = new ProductEntity();
        product.setName("Camera");
        product.setPricePerDay(BigDecimal.valueOf(100000));
        product.setStatus(ProductStatus.APPROVED);
        product.setOwner(owner);
        product.setCategory(category);
        product.setAddress("Da Nang");
        ReflectionTestUtils.setField(product, "id", productId);
        return product;
    }
}
