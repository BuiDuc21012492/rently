package com.shario.dto.request.rental;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * Request payload for admin dispute arbitration.
 */
public record AdminDecisionReq(
    @NotNull @DecimalMin(value = "0.00") BigDecimal finalDepreciationAmount,
    @NotBlank String decisionNote
) {
}
