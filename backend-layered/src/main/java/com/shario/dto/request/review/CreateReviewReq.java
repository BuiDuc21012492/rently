package com.shario.dto.request.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/**
 * Review creation request payload.
 */
public record CreateReviewReq(
    @NotNull UUID rentalId,
    @NotNull @Min(1) @Max(5) Integer rating,
    @Size(max = 2000) String comment
) {
}
