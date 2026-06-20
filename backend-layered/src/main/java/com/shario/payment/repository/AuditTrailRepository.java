package com.shario.payment.repository;

import com.shario.payment.entity.AuditTrailEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditTrailRepository extends JpaRepository<AuditTrailEntity, UUID> {
}
