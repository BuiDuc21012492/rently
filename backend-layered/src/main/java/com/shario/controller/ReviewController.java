package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.request.review.CreateReviewReq;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.review.ReviewRes;
import com.shario.service.ReviewService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.Locale;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Review endpoints.
 */
@RestController
@RequestMapping("/api/reviews")
public class ReviewController extends BaseController {

    private final ReviewService reviewService;

    public ReviewController(MessageSource messageSource, ReviewService reviewService) {
        super(messageSource);
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<ApiRes<ReviewRes>> create(
        Principal principal,
        @Valid @RequestBody CreateReviewReq request,
        Locale locale
    ) {
        return success(MessageKeys.REVIEW_CREATE_SUCCESS, reviewService.create(principal.getName(), request), locale);
    }
}
