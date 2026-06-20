package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.common.utils.DateUtils;
import com.shario.dto.request.rental.CreateRentalReq;
import com.shario.dto.response.rental.RentalRes;
import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import com.shario.entity.UserEntity;
import com.shario.payment.entity.AuditTrailEntity;
import com.shario.payment.repository.AuditTrailRepository;
import com.shario.repository.ProductRepository;
import com.shario.repository.RentalRepository;
import com.shario.repository.DepreciationAssessmentRepository;
import com.shario.repository.DisputeRepository;
import com.shario.repository.AdminDecisionRepository;
import com.shario.entity.DepreciationAssessmentEntity;
import com.shario.entity.DisputeEntity;
import com.shario.entity.AdminDecisionEntity;
import com.shario.service.RentalService;
import com.shario.service.UserService;
import java.math.BigDecimal;
import java.util.EnumSet;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Rental service implementation.
 */
@Service
public class RentalServiceImpl implements RentalService {

    private final RentalRepository rentalRepository;
    private final ProductRepository productRepository;
    private final UserService userService;
    private final AuditTrailRepository auditTrailRepository;
    private final DepreciationAssessmentRepository depreciationAssessmentRepository;
    private final DisputeRepository disputeRepository;
    private final AdminDecisionRepository adminDecisionRepository;

    public RentalServiceImpl(
        RentalRepository rentalRepository,
        ProductRepository productRepository,
        UserService userService,
        AuditTrailRepository auditTrailRepository,
        DepreciationAssessmentRepository depreciationAssessmentRepository,
        DisputeRepository disputeRepository,
        AdminDecisionRepository adminDecisionRepository
    ) {
        this.rentalRepository = rentalRepository;
        this.productRepository = productRepository;
        this.userService = userService;
        this.auditTrailRepository = auditTrailRepository;
        this.depreciationAssessmentRepository = depreciationAssessmentRepository;
        this.disputeRepository = disputeRepository;
        this.adminDecisionRepository = adminDecisionRepository;
    }

    @Override
    @Transactional
    public RentalRes create(String renterEmail, CreateRentalReq request) {
        if (!DateUtils.isDateRangeValid(request.startDate(), request.endDate())) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_DATE);
        }

        UserEntity renter = userService.getEntityByEmail(renterEmail);
        ProductEntity product = productRepository.findById(request.productId())
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.PRODUCT_NOT_FOUND));
        if (product.getStatus() != ProductStatus.APPROVED) {
            throw new CustomBusinessException(ErrorCodes.PRODUCT_UNAVAILABLE);
        }
        if (product.getOwner().getId().equals(renter.getId())) {
            throw new CustomBusinessException(ErrorCodes.PRODUCT_UNAVAILABLE);
        }
        if (hasDateConflict(product.getId(), request)) {
            throw new CustomBusinessException(ErrorCodes.RENTAL_DATE_CONFLICT);
        }

        long rentalDays = DateUtils.calculateRentalDays(request.startDate(), request.endDate());
        RentalEntity rental = new RentalEntity();
        rental.setProduct(product);
        rental.setRenter(renter);
        rental.setStartDate(request.startDate());
        rental.setEndDate(request.endDate());
        rental.setTotalPrice(product.getPricePerDay().multiply(BigDecimal.valueOf(rentalDays)));
        rental.setDepositAmount(product.getDepositAmount());
        rental.setStatus(RentalStatus.CREATED);

        RentalEntity saved = rentalRepository.save(rental);

        // Audit Trail creation
        AuditTrailEntity audit = new AuditTrailEntity();
        audit.setAction("RENTAL_CREATED");
        audit.setActorId(renter.getId());
        audit.setActorRole(renter.getRole().name());
        audit.setNewValue(RentalStatus.CREATED.name());
        audit.setReason("Tenant created rental order, awaiting deposit payment.");
        auditTrailRepository.save(audit);

        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRes> getMyRentals(String userEmail) {
        UserEntity user = userService.getEntityByEmail(userEmail);
        List<RentalRes> renterRentals = rentalRepository.findByRenterIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
        List<RentalRes> ownerRentals = rentalRepository.findByProductOwnerIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
        return java.util.stream.Stream.concat(renterRentals.stream(), ownerRentals.stream()).toList();
    }

    @Override
    @Transactional
    public RentalRes updateStatus(String userEmail, UUID rentalId, RentalStatus status) {
        UserEntity user = userService.getEntityByEmail(userEmail);
        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        boolean isRenter = rental.getRenter().getId().equals(user.getId());
        boolean isOwner = rental.getProduct().getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == com.shario.entity.UserRole.ADMIN;

        if (!isRenter && !isOwner && !isAdmin) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        validateTransition(rental, status, isRenter, isOwner, isAdmin);
        
        String oldStatus = rental.getStatus().name();
        rental.setStatus(status);
        RentalEntity saved = rentalRepository.save(rental);

        // Audit status transition
        AuditTrailEntity audit = new AuditTrailEntity();
        audit.setAction("RENTAL_STATUS_CHANGED");
        audit.setActorId(user.getId());
        audit.setActorRole(user.getRole().name());
        audit.setOldValue(oldStatus);
        audit.setNewValue(status.name());
        audit.setReason("Rental status updated manually.");
        auditTrailRepository.save(audit);

        return toResponse(saved);
    }

    private boolean hasDateConflict(UUID productId, CreateRentalReq request) {
        return rentalRepository.existsDateConflict(
            productId,
            request.startDate(),
            request.endDate(),
            EnumSet.of(RentalStatus.CREATED, RentalStatus.RENTING, RentalStatus.RETURNING, RentalStatus.DISPUTED)
        );
    }

    private void validateTransition(RentalEntity rental, RentalStatus target, boolean isRenter, boolean isOwner, boolean isAdmin) {
        RentalStatus current = rental.getStatus();
        boolean allowed = switch (target) {
            case RENTING -> false; // Handled dynamically on successful payment validation
            case RETURNING -> current == RentalStatus.RENTING && isRenter;
            case DEPRECIATION_SUBMITTED -> false; // Handled dynamically on depreciation submit
            case DISPUTED -> false; // Handled dynamically on dispute submit
            case COMPLETED -> false; // Handled dynamically on accept or admin resolve
            case CANCELLED -> current == RentalStatus.CREATED && (isRenter || isOwner);
            case CREATED -> false;
        };
        if (!allowed) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRes> getDisputedRentals(String adminEmail) {
        UserEntity user = userService.getEntityByEmail(adminEmail);
        if (user.getRole() != com.shario.entity.UserRole.ADMIN) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }
        return rentalRepository.findByStatusOrderByCreatedAtDesc(RentalStatus.DISPUTED)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    private RentalRes toResponse(RentalEntity rental) {
        DepreciationAssessmentEntity dep = depreciationAssessmentRepository.findByRentalId(rental.getId()).orElse(null);
        DisputeEntity dispute = disputeRepository.findByRentalId(rental.getId()).orElse(null);
        AdminDecisionEntity decision = adminDecisionRepository.findByRentalId(rental.getId()).orElse(null);

        return new RentalRes(
            rental.getId(),
            rental.getProduct().getId(),
            rental.getProduct().getName(),
            rental.getRenter().getId(),
            rental.getRenter().getName(),
            rental.getStartDate(),
            rental.getEndDate(),
            rental.getTotalPrice(),
            rental.getDepositAmount(),
            rental.getStatus(),
            rental.getCreatedAt(),
            rental.getUpdatedAt(),
            dep != null ? dep.getDepreciationAmount() : null,
            dep != null ? dep.getReason() : null,
            dep != null ? dep.getEvidenceUrls() : null,
            dispute != null ? dispute.getReason() : null,
            dispute != null ? dispute.getEvidenceUrls() : null,
            dispute != null ? dispute.getStatus().name() : null,
            decision != null ? decision.getFinalDepreciation() : null,
            decision != null ? decision.getDecisionNote() : null
        );
    }
}
