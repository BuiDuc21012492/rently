package com.shario.dto.response.rental;

import com.shario.entity.RentalStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Rental order response.
 */
public record RentalRes(
    UUID id,
    UUID productId,
    String productName,
    UUID renterId,
    String renterName,
    LocalDate startDate,
    LocalDate endDate,
    BigDecimal totalPrice,
    BigDecimal depositAmount,
    RentalStatus status,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt,
    BigDecimal proposedDepreciationAmount,
    String depreciationReason,
    List<String> depreciationEvidenceUrls,
    String disputeReason,
    List<String> disputeEvidenceUrls,
    String disputeStatus,
    BigDecimal adminDecisionFinalDepreciation,
    String adminDecisionNote
) {
}
