package com.shario.entity;

/**
 * Lifecycle states for a rental order.
 */
public enum RentalStatus {
    CREATED,
    RENTING,
    RETURNING,
    DEPRECIATION_SUBMITTED,
    DISPUTED,
    COMPLETED,
    CANCELLED
}
