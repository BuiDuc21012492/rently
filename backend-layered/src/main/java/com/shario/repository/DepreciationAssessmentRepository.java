package com.shario.repository;

import com.shario.entity.DepreciationAssessmentEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence layer for landlord depreciation proposals.
 */
public interface DepreciationAssessmentRepository extends JpaRepository<DepreciationAssessmentEntity, UUID> {
    Optional<DepreciationAssessmentEntity> findByRentalId(UUID rentalId);
}
