package com.shario.repository;

import com.shario.entity.DisputeEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence layer for tenant disputes.
 */
public interface DisputeRepository extends JpaRepository<DisputeEntity, UUID> {
    Optional<DisputeEntity> findByRentalId(UUID rentalId);
}
