package com.shario.repository;

import com.shario.entity.ReviewEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence access for rental reviews.
 */
public interface ReviewRepository extends JpaRepository<ReviewEntity, UUID> {

    boolean existsByRentalId(UUID rentalId);
}
