package com.shario.repository;

import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Persistence access for rental orders and date-conflict checks.
 */
public interface RentalRepository extends JpaRepository<RentalEntity, UUID> {

    List<RentalEntity> findByRenterIdOrderByCreatedAtDesc(UUID renterId);

    List<RentalEntity> findByProductOwnerIdOrderByCreatedAtDesc(UUID ownerId);

    List<RentalEntity> findByStatusOrderByCreatedAtDesc(RentalStatus status);

    @Query("""
        select count(r) > 0
        from RentalEntity r
        where r.product.id = :productId
          and r.status in :blockingStatuses
          and r.startDate <= :endDate
          and r.endDate >= :startDate
        """)
    boolean existsDateConflict(
        @Param("productId") UUID productId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate,
        @Param("blockingStatuses") Collection<RentalStatus> blockingStatuses
    );
}
