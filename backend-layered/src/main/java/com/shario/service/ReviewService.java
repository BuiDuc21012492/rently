package com.shario.service;

import com.shario.dto.request.review.CreateReviewReq;
import com.shario.dto.response.review.ReviewRes;

/**
 * Review creation use cases.
 */
public interface ReviewService {

    ReviewRes create(String renterEmail, CreateReviewReq request);
}
