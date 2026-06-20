package com.shario.entity;

import com.shario.common.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Depreciation assessment proposed by the landlord.
 */
@Entity
@Table(name = "depreciation_assessments")
public class DepreciationAssessmentEntity extends BaseEntity {

    @Column(name = "rental_id", nullable = false, unique = true)
    private UUID rentalId;

    @Column(name = "lessor_id", nullable = false)
    private UUID lessorId;

    @Column(name = "depreciation_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal depreciationAmount;

    @Column(name = "reason", nullable = false, length = 500)
    private String reason;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "depreciation_evidence_urls", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "url", columnDefinition = "TEXT")
    private List<String> evidenceUrls = new ArrayList<>();

    public UUID getRentalId() {
        return rentalId;
    }

    public void setRentalId(UUID rentalId) {
        this.rentalId = rentalId;
    }

    public UUID getLessorId() {
        return lessorId;
    }

    public void setLessorId(UUID lessorId) {
        this.lessorId = lessorId;
    }

    public BigDecimal getDepreciationAmount() {
        return depreciationAmount;
    }

    public void setDepreciationAmount(BigDecimal depreciationAmount) {
        this.depreciationAmount = depreciationAmount;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public List<String> getEvidenceUrls() {
        return evidenceUrls;
    }

    public void setEvidenceUrls(List<String> evidenceUrls) {
        this.evidenceUrls = evidenceUrls;
    }
}
