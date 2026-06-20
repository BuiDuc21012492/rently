package com.shario.payment.entity;

import com.shario.common.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Log of transactional payments made via VietQR.
 */
@Entity
@Table(name = "payments")
public class PaymentEntity extends BaseEntity {

    @Column(name = "order_id")
    private String orderId;

    @Column(name = "rental_id", nullable = false)
    private UUID rentalId;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_type", nullable = false, length = 50)
    private PaymentType paymentType;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 50)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Column(name = "vietqr_order_id")
    private String vietQrOrderId;

    @Column(name = "vietqr_transaction_id")
    private String vietQrTransactionId;

    @Column(name = "qr_content", columnDefinition = "TEXT")
    private String qrContent;

    @Column(name = "qr_image_url", columnDefinition = "TEXT")
    private String qrImageUrl;

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public UUID getRentalId() {
        return rentalId;
    }

    public void setRentalId(UUID rentalId) {
        this.rentalId = rentalId;
    }

    public UUID getTenantId() {
        return tenantId;
    }

    public void setTenantId(UUID tenantId) {
        this.tenantId = tenantId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public PaymentType getPaymentType() {
        return paymentType;
    }

    public void setPaymentType(PaymentType paymentType) {
        this.paymentType = paymentType;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getVietQrOrderId() {
        return vietQrOrderId;
    }

    public void setVietQrOrderId(String vietQrOrderId) {
        this.vietQrOrderId = vietQrOrderId;
    }

    public String getVietQrTransactionId() {
        return vietQrTransactionId;
    }

    public void setVietQrTransactionId(String vietQrTransactionId) {
        this.vietQrTransactionId = vietQrTransactionId;
    }

    public String getQrContent() {
        return qrContent;
    }

    public void setQrContent(String qrContent) {
        this.qrContent = qrContent;
    }

    public String getQrImageUrl() {
        return qrImageUrl;
    }

    public void setQrImageUrl(String qrImageUrl) {
        this.qrImageUrl = qrImageUrl;
    }
}
