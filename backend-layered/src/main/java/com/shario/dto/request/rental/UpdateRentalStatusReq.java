package com.shario.dto.request.rental;

import com.shario.entity.RentalStatus;
import jakarta.validation.constraints.NotNull;

/**
 * Rental status transition request payload.
 */
public record UpdateRentalStatusReq(
    @NotNull RentalStatus status
) {
}
