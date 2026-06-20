package com.shario.payment.repository;

import com.shario.payment.entity.PaymentEntity;
import com.shario.payment.entity.PaymentStatus;
import com.shario.payment.entity.PaymentType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PaymentRepository extends JpaRepository<PaymentEntity, UUID> {

    List<PaymentEntity> findByRentalIdAndPaymentTypeAndPaymentStatus(
        UUID rentalId,
        PaymentType paymentType,
        PaymentStatus paymentStatus
    );

    List<PaymentEntity> findByPaymentStatus(PaymentStatus paymentStatus);
}
