package com.shario.repository;

import com.shario.entity.AdminDecisionEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence layer for administrator arbitration decisions.
 */
public interface AdminDecisionRepository extends JpaRepository<AdminDecisionEntity, UUID> {
    Optional<AdminDecisionEntity> findByRentalId(UUID rentalId);
}
