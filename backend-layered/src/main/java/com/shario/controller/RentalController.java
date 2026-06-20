package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.request.rental.CreateRentalReq;
import com.shario.dto.request.rental.UpdateRentalStatusReq;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.rental.RentalRes;
import com.shario.service.RentalService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Rental order endpoints.
 */
@RestController
@RequestMapping("/api/rentals")
public class RentalController extends BaseController {

    private final RentalService rentalService;

    public RentalController(MessageSource messageSource, RentalService rentalService) {
        super(messageSource);
        this.rentalService = rentalService;
    }

    @PostMapping
    public ResponseEntity<ApiRes<RentalRes>> create(
        Principal principal,
        @Valid @RequestBody CreateRentalReq request,
        Locale locale
    ) {
        return success(MessageKeys.RENTAL_CREATE_SUCCESS, rentalService.create(principal.getName(), request), locale);
    }

    @GetMapping("/my")
    public ResponseEntity<ApiRes<List<RentalRes>>> getMyRentals(Principal principal, Locale locale) {
        return success(MessageKeys.RENTAL_LIST_SUCCESS, rentalService.getMyRentals(principal.getName()), locale);
    }

    @GetMapping("/disputed")
    public ResponseEntity<ApiRes<List<RentalRes>>> getDisputedRentals(Principal principal, Locale locale) {
        return success(MessageKeys.RENTAL_LIST_SUCCESS, rentalService.getDisputedRentals(principal.getName()), locale);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiRes<RentalRes>> updateStatus(
        Principal principal,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateRentalStatusReq request,
        Locale locale
    ) {
        return success(
            MessageKeys.RENTAL_STATUS_SUCCESS,
            rentalService.updateStatus(principal.getName(), id, request.status()),
            locale
        );
    }
}
