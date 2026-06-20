package com.shario.payment.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import com.shario.payment.client.VietQrClient;
import com.shario.payment.dto.PaymentQrRes;
import com.shario.payment.dto.PaymentStatusRes;
import com.shario.payment.entity.AuditTrailEntity;
import com.shario.payment.entity.PaymentEntity;
import com.shario.payment.entity.PaymentStatus;
import com.shario.payment.entity.PaymentType;
import com.shario.payment.repository.AuditTrailRepository;
import com.shario.payment.repository.PaymentRepository;
import com.shario.payment.service.PaymentService;
import com.shario.repository.RentalRepository;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final RentalRepository rentalRepository;
    private final AuditTrailRepository auditTrailRepository;
    private final VietQrClient vietQrClient;

    @Value("${payment.timeout-minutes:15}")
    private int timeoutMinutes;

    public PaymentServiceImpl(
        PaymentRepository paymentRepository,
        RentalRepository rentalRepository,
        AuditTrailRepository auditTrailRepository,
        VietQrClient vietQrClient
    ) {
        this.paymentRepository = paymentRepository;
        this.rentalRepository = rentalRepository;
        this.auditTrailRepository = auditTrailRepository;
        this.vietQrClient = vietQrClient;
    }

    @Override
    @Transactional
    public PaymentQrRes generateDepositQr(UUID rentalId) {
        RentalEntity rental = rentalRepository.findById(rentalId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));

        if (rental.getStatus() != RentalStatus.CREATED) {
            throw new CustomBusinessException(ErrorCodes.INVALID_RENTAL_STATUS);
        }

        List<PaymentEntity> existingPayments = paymentRepository.findByRentalIdAndPaymentTypeAndPaymentStatus(
            rentalId, PaymentType.DEPOSIT, PaymentStatus.PENDING
        );
        if (!existingPayments.isEmpty()) {
            PaymentEntity existing = existingPayments.get(0);
            OffsetDateTime expiredAt = existing.getCreatedAt().plusMinutes(timeoutMinutes);
            return new PaymentQrRes(existing.getId(), existing.getAmount(), existing.getQrImageUrl(), expiredAt);
        }

        BigDecimal fee = rental.getTotalPrice();
        BigDecimal deposit = rental.getDepositAmount();
        BigDecimal amount = fee.add(deposit);

        String orderId = "RENTAL_" + rental.getId().toString();
        String content = "SHARIO_" + rental.getId().toString().substring(0, 8).toUpperCase();

        VietQrClient.QrGenerationResult qrResult = vietQrClient.generateQr(orderId, amount, content);

        PaymentEntity payment = new PaymentEntity();
        payment.setOrderId(orderId);
        payment.setRentalId(rental.getId());
        payment.setTenantId(rental.getRenter().getId());
        payment.setAmount(amount);
        payment.setPaymentType(PaymentType.DEPOSIT);
        payment.setPaymentStatus(PaymentStatus.PENDING);
        payment.setQrContent(qrResult.qrContent());
        payment.setQrImageUrl(qrResult.qrImageUrl());
        payment.setVietQrOrderId(orderId);
        payment = paymentRepository.save(payment);

        // Audit Trail
        AuditTrailEntity audit = new AuditTrailEntity();
        audit.setAction("QR_GENERATED");
        audit.setActorId(rental.getRenter().getId());
        audit.setActorRole("USER");
        audit.setNewValue("Payment " + payment.getId() + " PENDING - Amount: " + amount);
        audit.setReason("Tenant initiated payment for rental order.");
        auditTrailRepository.save(audit);

        OffsetDateTime expiredAt = OffsetDateTime.now().plusMinutes(timeoutMinutes);

        return new PaymentQrRes(payment.getId(), amount, qrResult.qrImageUrl(), expiredAt);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentStatusRes checkStatus(UUID paymentId) {
        PaymentEntity payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.PAYMENT_NOT_FOUND));
        return new PaymentStatusRes(payment.getPaymentStatus());
    }

    @Override
    @Transactional
    public void processWebhook(Map<String, Object> webhookPayload) {
        String orderId = (String) webhookPayload.get("orderId");
        String transactionId = (String) webhookPayload.get("transactionId");
        String status = (String) webhookPayload.get("status");

        if (orderId == null || status == null) {
            throw new CustomBusinessException(ErrorCodes.INVALID_CREDENTIALS);
        }

        UUID rentalId;
        try {
            rentalId = UUID.fromString(orderId.replace("RENTAL_", ""));
        } catch (Exception ex) {
            throw new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND);
        }

        List<PaymentEntity> pendingPayments = paymentRepository.findByRentalIdAndPaymentTypeAndPaymentStatus(
            rentalId, PaymentType.DEPOSIT, PaymentStatus.PENDING
        );
        if (pendingPayments.isEmpty()) {
            throw new CustomBusinessException(ErrorCodes.PAYMENT_NOT_FOUND);
        }
        PaymentEntity payment = pendingPayments.get(0);

        // Expire any other duplicate pending payments
        for (int i = 1; i < pendingPayments.size(); i++) {
            PaymentEntity extra = pendingPayments.get(i);
            extra.setPaymentStatus(PaymentStatus.EXPIRED);
            paymentRepository.save(extra);
        }

        if ("SUCCESS".equalsIgnoreCase(status)) {
            payment.setPaymentStatus(PaymentStatus.SUCCESS);
            payment.setVietQrTransactionId(transactionId);
            paymentRepository.save(payment);

            RentalEntity rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));
            
            String oldStatus = rental.getStatus().name();
            rental.setStatus(RentalStatus.RENTING);
            rentalRepository.save(rental);

            // Audit payment success
            AuditTrailEntity auditPay = new AuditTrailEntity();
            auditPay.setAction("PAYMENT_SUCCESS");
            auditPay.setActorId(rental.getRenter().getId());
            auditPay.setActorRole("USER");
            auditPay.setOldValue(PaymentStatus.PENDING.name());
            auditPay.setNewValue(PaymentStatus.SUCCESS.name());
            auditPay.setReason("VietQR payment transaction verified successfully.");
            auditTrailRepository.save(auditPay);

            // Audit rental status transition
            AuditTrailEntity auditRental = new AuditTrailEntity();
            auditRental.setAction("RENTAL_STATUS_CHANGED");
            auditRental.setActorId(rental.getRenter().getId());
            auditRental.setActorRole("USER");
            auditRental.setOldValue(oldStatus);
            auditRental.setNewValue(RentalStatus.RENTING.name());
            auditRental.setReason("Rental status updated automatically to RENTING after deposit payment.");
            auditTrailRepository.save(auditRental);
        } else {
            payment.setPaymentStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);

            AuditTrailEntity auditPay = new AuditTrailEntity();
            auditPay.setAction("PAYMENT_FAILED");
            auditPay.setActorId(payment.getTenantId());
            auditPay.setActorRole("USER");
            auditPay.setOldValue(PaymentStatus.PENDING.name());
            auditPay.setNewValue(PaymentStatus.FAILED.name());
            auditPay.setReason("VietQR payment transaction failed.");
            auditTrailRepository.save(auditPay);
        }
    }

    @Override
    @Transactional
    public void simulateSuccess(UUID paymentId) {
        PaymentEntity payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.PAYMENT_NOT_FOUND));

        Map<String, Object> mockPayload = new java.util.HashMap<>();
        mockPayload.put("orderId", payment.getOrderId());
        mockPayload.put("transactionId", "SIM_TXN_" + UUID.randomUUID().toString().substring(0, 8));
        mockPayload.put("status", "SUCCESS");

        processWebhook(mockPayload);
    }

    @Scheduled(fixedDelay = 30000) // Runs every 30 seconds
    @Transactional
    public void reconcilePendingPayments() {
        List<PaymentEntity> pendingPayments = paymentRepository.findByPaymentStatus(PaymentStatus.PENDING);
        OffsetDateTime cutoff = OffsetDateTime.now().minusMinutes(timeoutMinutes);

        for (PaymentEntity payment : pendingPayments) {
            if (payment.getCreatedAt().isBefore(cutoff)) {
                payment.setPaymentStatus(PaymentStatus.EXPIRED);
                paymentRepository.save(payment);

                AuditTrailEntity audit = new AuditTrailEntity();
                audit.setAction("PAYMENT_EXPIRED");
                audit.setActorId(payment.getTenantId());
                audit.setActorRole("USER");
                audit.setOldValue(PaymentStatus.PENDING.name());
                audit.setNewValue(PaymentStatus.EXPIRED.name());
                audit.setReason("Payment expired due to transaction timeout.");
                auditTrailRepository.save(audit);
            }
        }
    }
}
