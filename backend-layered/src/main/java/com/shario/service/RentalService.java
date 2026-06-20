package com.shario.service;

import com.shario.dto.request.rental.CreateRentalReq;
import com.shario.dto.response.rental.RentalRes;
import com.shario.entity.RentalStatus;
import java.util.List;
import java.util.UUID;

/**
 * Rental order use cases.
 */
public interface RentalService {

    RentalRes create(String renterEmail, CreateRentalReq request);

    List<RentalRes> getMyRentals(String userEmail);

    RentalRes updateStatus(String userEmail, UUID rentalId, RentalStatus status);

    List<RentalRes> getDisputedRentals(String adminEmail);
}
