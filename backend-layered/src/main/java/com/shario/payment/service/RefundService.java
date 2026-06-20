package com.shario.payment.service;

import com.shario.dto.request.rental.AdminDecisionReq;
import com.shario.dto.request.rental.DepreciationReq;
import com.shario.dto.request.rental.DisputeReq;
import com.shario.dto.response.rental.RentalRes;
import java.util.UUID;

public interface RefundService {

    RentalRes submitDepreciation(String lessorEmail, UUID rentalId, DepreciationReq req);

    RentalRes acceptDepreciation(String tenantEmail, UUID rentalId);

    RentalRes submitDispute(String tenantEmail, UUID rentalId, DisputeReq req);

    RentalRes resolveDispute(String adminEmail, UUID rentalId, AdminDecisionReq req);
}
