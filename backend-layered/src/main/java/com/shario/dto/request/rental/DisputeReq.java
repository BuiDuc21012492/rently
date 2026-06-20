package com.shario.dto.request.rental;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

/**
 * Request payload for lodging a tenant dispute.
 */
public record DisputeReq(
    @NotBlank String reason,
    List<String> evidenceImages
) {
}
