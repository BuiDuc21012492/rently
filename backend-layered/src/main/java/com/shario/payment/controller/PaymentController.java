package com.shario.payment.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.rental.RentalRes;
import com.shario.payment.dto.PaymentQrRes;
import com.shario.payment.dto.PaymentStatusRes;
import com.shario.payment.entity.PaymentStatus;
import com.shario.payment.service.PaymentService;
import com.shario.payment.service.RefundService;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.shario.dto.request.rental.DepreciationReq;
import com.shario.dto.request.rental.DisputeReq;
import com.shario.dto.request.rental.AdminDecisionReq;
import jakarta.validation.Valid;

/**
 * Payment and Escrow settlement endpoints.
 */
@RestController
@RequestMapping("/api/payments")
public class PaymentController extends BaseController {

    private final PaymentService paymentService;
    private final RefundService refundService;

    public PaymentController(
        MessageSource messageSource,
        PaymentService paymentService,
        RefundService refundService
    ) {
        super(messageSource);
        this.paymentService = paymentService;
        this.refundService = refundService;
    }

    @PostMapping("/deposit/{orderId}")
    public ResponseEntity<ApiRes<PaymentQrRes>> generateDepositQr(
        Principal principal,
        @PathVariable UUID orderId,
        Locale locale
    ) {
        PaymentQrRes res = paymentService.generateDepositQr(orderId);
        return success(MessageKeys.RENTAL_CREATE_SUCCESS, res, locale); // Reuses creation key or fallback
    }

    @GetMapping("/{paymentId}/status")
    public ResponseEntity<ApiRes<PaymentStatusRes>> checkStatus(
        Principal principal,
        @PathVariable UUID paymentId,
        Locale locale
    ) {
        PaymentStatusRes res = paymentService.checkStatus(paymentId);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, res, locale);
    }

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, String>> processWebhook(@RequestBody Map<String, Object> payload) {
        paymentService.processWebhook(payload);
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{paymentId}/simulate-success")
    public ResponseEntity<ApiRes<PaymentStatusRes>> simulateSuccess(
        Principal principal,
        @PathVariable UUID paymentId,
        Locale locale
    ) {
        paymentService.simulateSuccess(paymentId);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, new PaymentStatusRes(PaymentStatus.SUCCESS), locale);
    }

    @PostMapping("/rentals/{rentalId}/depreciation")
    public ResponseEntity<ApiRes<RentalRes>> submitDepreciation(
        Principal principal,
        @PathVariable UUID rentalId,
        @Valid @RequestBody DepreciationReq req,
        Locale locale
    ) {
        RentalRes res = refundService.submitDepreciation(principal.getName(), rentalId, req);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, res, locale);
    }

    @PostMapping("/rentals/{rentalId}/depreciation/accept")
    public ResponseEntity<ApiRes<RentalRes>> acceptDepreciation(
        Principal principal,
        @PathVariable UUID rentalId,
        Locale locale
    ) {
        RentalRes res = refundService.acceptDepreciation(principal.getName(), rentalId);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, res, locale);
    }

    @PostMapping("/rentals/{rentalId}/dispute")
    public ResponseEntity<ApiRes<RentalRes>> submitDispute(
        Principal principal,
        @PathVariable UUID rentalId,
        @Valid @RequestBody DisputeReq req,
        Locale locale
    ) {
        RentalRes res = refundService.submitDispute(principal.getName(), rentalId, req);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, res, locale);
    }

    @PostMapping("/admin/rentals/{rentalId}/dispute/resolve")
    public ResponseEntity<ApiRes<RentalRes>> resolveDispute(
        Principal principal,
        @PathVariable UUID rentalId,
        @Valid @RequestBody AdminDecisionReq req,
        Locale locale
    ) {
        RentalRes res = refundService.resolveDispute(principal.getName(), rentalId, req);
        return success(MessageKeys.RENTAL_STATUS_SUCCESS, res, locale);
    }
}
