package com.shario.payment.service;

import com.shario.payment.dto.PaymentQrRes;
import com.shario.payment.dto.PaymentStatusRes;
import java.util.Map;
import java.util.UUID;

public interface PaymentService {

    PaymentQrRes generateDepositQr(UUID rentalId);

    PaymentStatusRes checkStatus(UUID paymentId);
    
    void simulateSuccess(UUID paymentId);

    void processWebhook(Map<String, Object> webhookPayload);
}
