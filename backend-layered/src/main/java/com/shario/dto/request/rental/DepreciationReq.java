package com.shario.dto.request.rental;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

/**
 * Request payload for proposing item depreciation on return.
 */
public record DepreciationReq(
    @NotNull @DecimalMin(value = "0.00") BigDecimal depreciationAmount,
    @NotBlank String reason,
    List<String> evidenceImages
) {
}
