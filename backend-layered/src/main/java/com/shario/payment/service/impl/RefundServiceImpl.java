package com.shario.payment.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.request.rental.AdminDecisionReq;
import com.shario.dto.request.rental.DepreciationReq;
import com.shario.dto.request.rental.DisputeReq;
import com.shario.dto.response.rental.RentalRes;
import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import com.shario.entity.UserEntity;
import com.shario.entity.UserRole;
import com.shario.entity.DepreciationAssessmentEntity;
import com.shario.entity.DisputeEntity;
import com.shario.entity.DisputeStatus;
import com.shario.entity.AdminDecisionEntity;
import com.shario.payment.entity.AuditTrailEntity;
import com.shario.payment.entity.PaymentEntity;
import com.shario.payment.entity.PaymentStatus;
import com.shario.payment.entity.PaymentType;
import com.shario.payment.repository.AuditTrailRepository;
import com.shario.payment.repository.PaymentRepository;
import com.shario.payment.service.RefundService;
import com.shario.repository.RentalRepository;
import com.shario.repository.DepreciationAssessmentRepository;
import com.shario.repository.DisputeRepository;
import com.shario.repository.AdminDecisionRepository;
import com.shario.service.UserService;
import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RefundServiceImpl implements RefundService {

    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final AuditTrailRepository auditTrailRepository;
    private final UserService userService;
    private final DepreciationAssessmentRepository depreciationAssessmentRepository;
    private final DisputeRepository disputeRepository;
    private final AdminDecisionRepository adminDecisionRepository;

    @Value("${platform.commission-percent:5}")
    private double commissionPercent;

    public RefundServiceImpl(
        RentalRepository rentalRepository,
        PaymentRepository paymentRepository,
        AuditTrailRepository auditTrailRepository,
        UserService userService,
        DepreciationAssessmentRepository depreciationAssessmentRepository,
        DisputeRepository disputeRepository,
        AdminDecisionRepository adminDecisionRepository
    ) {
        this.rentalRepository = rentalRepository;
        this.paymentRepository = paymentRepository;
        this.auditTrailRepository = auditTrailRepository;
        this.userService = userService;
        this.depreciationAssessmentRepository = depreciationAssessmentRepository;
        this.disputeRepository = disputeRepository;
        this.adminDecisionRepository = adminDecisionRepository;
    }

    @Override
    @Transactional
    public RentalRes submitDepreciation(String lessorEmail, UUID rentalId, DepreciationReq req) {
        UserEntity lessor = userService.getEntityByEmail(lessorEmail);
        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        if (!rental.getProduct().getOwner().getId().equals(lessor.getId())) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        if (rental.getStatus() != RentalStatus.RETURNING) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        BigDecimal amount = req.depreciationAmount();
        if (amount.compareTo(BigDecimal.ZERO) < 0 || amount.compareTo(rental.getDepositAmount()) > 0) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        // Save depreciation assessment
        DepreciationAssessmentEntity assessment = new DepreciationAssessmentEntity();
        assessment.setRentalId(rentalId);
        assessment.setLessorId(lessor.getId());
        assessment.setDepreciationAmount(amount);
        assessment.setReason(req.reason());
        if (req.evidenceImages() != null) {
            assessment.setEvidenceUrls(req.evidenceImages());
        }
        depreciationAssessmentRepository.save(assessment);

        // Update status to DEPRECIATION_SUBMITTED
        String oldStatus = rental.getStatus().name();
        rental.setStatus(RentalStatus.DEPRECIATION_SUBMITTED);
        rentalRepository.save(rental);

        // Audit Trail
        AuditTrailEntity auditStatus = new AuditTrailEntity();
        auditStatus.setAction("RENTAL_STATUS_CHANGED");
        auditStatus.setActorId(lessor.getId());
        auditStatus.setActorRole("USER");
        auditStatus.setOldValue(oldStatus);
        auditStatus.setNewValue(RentalStatus.DEPRECIATION_SUBMITTED.name());
        auditStatus.setReason("Lessor submitted depreciation assessment.");
        auditTrailRepository.save(auditStatus);

        return toResponse(rental);
    }

    @Override
    @Transactional
    public RentalRes acceptDepreciation(String tenantEmail, UUID rentalId) {
        UserEntity tenant = userService.getEntityByEmail(tenantEmail);
        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        if (!rental.getRenter().getId().equals(tenant.getId())) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        if (rental.getStatus() != RentalStatus.DEPRECIATION_SUBMITTED) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        DepreciationAssessmentEntity assessment = depreciationAssessmentRepository.findByRentalId(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        return executeRelease(rental, assessment.getDepreciationAmount(), tenant.getId(), "USER", "Tenant accepted depreciation proposed by lessor.");
    }

    @Override
    @Transactional
    public RentalRes submitDispute(String tenantEmail, UUID rentalId, DisputeReq req) {
        UserEntity tenant = userService.getEntityByEmail(tenantEmail);
        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        if (!rental.getRenter().getId().equals(tenant.getId())) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        if (rental.getStatus() != RentalStatus.DEPRECIATION_SUBMITTED) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        // Save Dispute
        DisputeEntity dispute = new DisputeEntity();
        dispute.setRentalId(rentalId);
        dispute.setTenantId(tenant.getId());
        dispute.setReason(req.reason());
        if (req.evidenceImages() != null) {
            dispute.setEvidenceUrls(req.evidenceImages());
        }
        dispute.setStatus(DisputeStatus.PENDING);
        disputeRepository.save(dispute);

        // Update status to DISPUTED
        String oldStatus = rental.getStatus().name();
        rental.setStatus(RentalStatus.DISPUTED);
        rentalRepository.save(rental);

        // Audit Trail
        AuditTrailEntity auditStatus = new AuditTrailEntity();
        auditStatus.setAction("RENTAL_STATUS_CHANGED");
        auditStatus.setActorId(tenant.getId());
        auditStatus.setActorRole("USER");
        auditStatus.setOldValue(oldStatus);
        auditStatus.setNewValue(RentalStatus.DISPUTED.name());
        auditStatus.setReason("Tenant submitted dispute against depreciation assessment.");
        auditTrailRepository.save(auditStatus);

        return toResponse(rental);
    }

    @Override
    @Transactional
    public RentalRes resolveDispute(String adminEmail, UUID rentalId, AdminDecisionReq req) {
        UserEntity admin = userService.getEntityByEmail(adminEmail);
        if (admin.getRole() != UserRole.ADMIN) {
            throw new CustomBusinessException(ErrorCodes.FORBIDDEN);
        }

        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        if (rental.getStatus() != RentalStatus.DISPUTED) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        DisputeEntity dispute = disputeRepository.findByRentalId(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        DepreciationAssessmentEntity assessment = depreciationAssessmentRepository.findByRentalId(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        BigDecimal finalAmount = req.finalDepreciationAmount();
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0 || finalAmount.compareTo(rental.getDepositAmount()) > 0) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        // Save Admin Decision
        AdminDecisionEntity decision = new AdminDecisionEntity();
        decision.setRentalId(rentalId);
        decision.setAdminId(admin.getId());
        decision.setOriginalDepreciation(assessment.getDepreciationAmount());
        decision.setFinalDepreciation(finalAmount);
        decision.setDecisionNote(req.decisionNote());
        adminDecisionRepository.save(decision);

        // Resolve dispute
        dispute.setStatus(DisputeStatus.RESOLVED);
        disputeRepository.save(dispute);

        // Execute Escrow Release
        return executeRelease(rental, finalAmount, admin.getId(), "ADMIN", "Admin resolved dispute: " + req.decisionNote());
    }

    private RentalRes executeRelease(RentalEntity rental, BigDecimal depreciationAmount, UUID actorId, String actorRole, String reason) {
        BigDecimal deposit = rental.getDepositAmount();
        BigDecimal refundAmount = deposit.subtract(depreciationAmount);
        BigDecimal totalLessorEarnings = rental.getTotalPrice().add(depreciationAmount);
        
        BigDecimal commissionAmount = totalLessorEarnings.multiply(BigDecimal.valueOf(commissionPercent))
            .divide(BigDecimal.valueOf(100), 2, BigDecimal.ROUND_HALF_UP);
        BigDecimal payoutAmount = totalLessorEarnings.subtract(commissionAmount);

        // 1. Save Refund to Tenant record (only if amount > 0)
        if (refundAmount.compareTo(BigDecimal.ZERO) > 0) {
            PaymentEntity refundPayment = new PaymentEntity();
            refundPayment.setOrderId("REFUND_" + rental.getId());
            refundPayment.setRentalId(rental.getId());
            refundPayment.setTenantId(rental.getRenter().getId());
            refundPayment.setAmount(refundAmount);
            refundPayment.setPaymentType(PaymentType.REFUND);
            refundPayment.setPaymentStatus(PaymentStatus.SUCCESS);
            refundPayment.setQrContent("N/A");
            refundPayment.setQrImageUrl("N/A");
            paymentRepository.save(refundPayment);
        }

        // 2. Save Payout to Lessor record (only if amount > 0)
        if (payoutAmount.compareTo(BigDecimal.ZERO) > 0) {
            PaymentEntity payoutPayment = new PaymentEntity();
            payoutPayment.setOrderId("PAYOUT_" + rental.getId());
            payoutPayment.setRentalId(rental.getId());
            payoutPayment.setTenantId(rental.getProduct().getOwner().getId());
            payoutPayment.setAmount(payoutAmount);
            payoutPayment.setPaymentType(PaymentType.DEPRECIATION_PAYOUT);
            payoutPayment.setPaymentStatus(PaymentStatus.SUCCESS);
            payoutPayment.setQrContent("N/A");
            payoutPayment.setQrImageUrl("N/A");
            paymentRepository.save(payoutPayment);
        }

        // 3. Update Rental status to COMPLETED
        String oldStatus = rental.getStatus().name();
        rental.setStatus(RentalStatus.COMPLETED);
        rental = rentalRepository.save(rental);

        // 4. Audit Trail Release
        AuditTrailEntity auditRelease = new AuditTrailEntity();
        auditRelease.setAction("ESCROW_RELEASE");
        auditRelease.setActorId(actorId);
        auditRelease.setActorRole(actorRole);
        auditRelease.setNewValue(String.format("Refund: %s, Payout: %s, Commission: %s", refundAmount, payoutAmount, commissionAmount));
        auditRelease.setReason(reason);
        auditTrailRepository.save(auditRelease);

        // 5. Audit Status Change
        AuditTrailEntity auditStatus = new AuditTrailEntity();
        auditStatus.setAction("RENTAL_STATUS_CHANGED");
        auditStatus.setActorId(actorId);
        auditStatus.setActorRole(actorRole);
        auditStatus.setOldValue(oldStatus);
        auditStatus.setNewValue(RentalStatus.COMPLETED.name());
        auditStatus.setReason("Rental completed upon successful escrow settlement.");
        auditTrailRepository.save(auditStatus);

        return toResponse(rental);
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
