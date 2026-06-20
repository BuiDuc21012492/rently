package com.shario.entity;

import com.shario.common.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Dispute resolution decision logged by the system administrator.
 */
@Entity
@Table(name = "admin_decisions")
public class AdminDecisionEntity extends BaseEntity {

    @Column(name = "rental_id", nullable = false, unique = true)
    private UUID rentalId;

    @Column(name = "admin_id", nullable = false)
    private UUID adminId;

    @Column(name = "original_depreciation", nullable = false, precision = 12, scale = 2)
    private BigDecimal originalDepreciation;

    @Column(name = "final_depreciation", nullable = false, precision = 12, scale = 2)
    private BigDecimal finalDepreciation;

    @Column(name = "decision_note", nullable = false, length = 500)
    private String decisionNote;

    public UUID getRentalId() {
        return rentalId;
    }

    public void setRentalId(UUID rentalId) {
        this.rentalId = rentalId;
    }

    public UUID getAdminId() {
        return adminId;
    }

    public void setAdminId(UUID adminId) {
        this.adminId = adminId;
    }

    public BigDecimal getOriginalDepreciation() {
        return originalDepreciation;
    }

    public void setOriginalDepreciation(BigDecimal originalDepreciation) {
        this.originalDepreciation = originalDepreciation;
    }

    public BigDecimal getFinalDepreciation() {
        return finalDepreciation;
    }

    public void setFinalDepreciation(BigDecimal finalDepreciation) {
        this.finalDepreciation = finalDepreciation;
    }

    public String getDecisionNote() {
        return decisionNote;
    }

    public void setDecisionNote(String decisionNote) {
        this.decisionNote = decisionNote;
    }
}
