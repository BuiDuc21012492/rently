package com.shario.payment.entity;

/**
 * Lifecycle states of a payment transaction.
 */
public enum PaymentStatus {
    PENDING,
    SUCCESS,
    FAILED,
    EXPIRED,
    REFUNDED
}
