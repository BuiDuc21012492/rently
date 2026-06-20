package com.shario.payment.client;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

/**
 * Client to interface with VietQR payment API.
 */
@Component
public class VietQrClient {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${vietqr.api-url:https://dev.vietqr.org/vqr/api/qr/generate-customer}")
    private String apiUrl;

    @Value("${vietqr.bank-code:VCB}")
    private String bankCode;

    @Value("${vietqr.bank-account:123456789}")
    private String bankAccount;

    @Value("${vietqr.user-bank-name:SHARIO ESCROW}")
    private String userBankName;

    @Value("${vietqr.service-code:RENTAL_DEPOSIT}")
    private String serviceCode;

    public static record QrGenerationResult(
        String qrContent,
        String qrImageUrl
    ) {}

    public QrGenerationResult generateQr(String orderId, BigDecimal amount, String content) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("amount", amount.toPlainString());
        requestBody.put("content", content);
        requestBody.put("bankAccount", bankAccount);
        requestBody.put("bankCode", bankCode);
        requestBody.put("userBankName", userBankName);
        requestBody.put("transType", "C");
        requestBody.put("orderId", orderId);
        requestBody.put("serviceCode", serviceCode);
        requestBody.put("qrType", "0");

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(apiUrl, entity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map body = response.getBody();
                Map data = (Map) body.get("data");
                if (data != null) {
                    String qrData = (String) data.get("qrData");
                    String qrCode = (String) data.get("qrCode");
                    if (qrCode != null) {
                        return new QrGenerationResult(qrData, qrCode);
                    }
                }
            }
        } catch (Exception ex) {
            // Fallback to a mock / fallback QR image generation if VietQR API is offline/mocked
            System.err.println("VietQR API request failed, using local mock QR: " + ex.getMessage());
        }

        // Mock fallback QR code using standard chart API
        String fallbackQrContent = String.format("vietqr://payment?bank=%s&account=%s&amount=%s&desc=%s",
            bankCode, bankAccount, amount.toPlainString(), content);
        String fallbackQrImageUrl = String.format("https://quickchart.io/qr?text=%s&size=300",
            java.net.URLEncoder.encode(fallbackQrContent, java.nio.charset.StandardCharsets.UTF_8));
        return new QrGenerationResult(fallbackQrContent, fallbackQrImageUrl);
    }
}
