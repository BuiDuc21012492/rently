package com.shario.dto.request.rental;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Rental creation request payload.
 */
public record CreateRentalReq(
    @NotNull UUID productId,
    @NotNull LocalDate startDate,
    @NotNull LocalDate endDate
) {
}
