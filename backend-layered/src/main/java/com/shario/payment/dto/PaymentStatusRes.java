package com.shario.payment.dto;

import com.shario.payment.entity.PaymentStatus;

/**
 * Status response for a payment.
 */
public record PaymentStatusRes(
    PaymentStatus status
) {
}
