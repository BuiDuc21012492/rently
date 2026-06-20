package com.shario.payment.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * QR Code response for initiating payments.
 */
public record PaymentQrRes(
    UUID paymentId,
    BigDecimal amount,
    String qrImageUrl,
    OffsetDateTime expiredAt
) {
}
