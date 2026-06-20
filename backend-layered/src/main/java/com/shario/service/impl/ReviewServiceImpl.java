package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.request.review.CreateReviewReq;
import com.shario.dto.response.review.ReviewRes;
import com.shario.entity.RentalEntity;
import com.shario.entity.RentalStatus;
import com.shario.entity.ReviewEntity;
import com.shario.entity.UserEntity;
import com.shario.repository.RentalRepository;
import com.shario.repository.ReviewRepository;
import com.shario.service.ReviewService;
import com.shario.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Review service implementation.
 */
@Service
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final RentalRepository rentalRepository;
    private final UserService userService;

    public ReviewServiceImpl(
        ReviewRepository reviewRepository,
        RentalRepository rentalRepository,
        UserService userService
    ) {
        this.reviewRepository = reviewRepository;
        this.rentalRepository = rentalRepository;
        this.userService = userService;
    }

    @Override
    @Transactional
    public ReviewRes create(String renterEmail, CreateReviewReq request) {
        UserEntity renter = userService.getEntityByEmail(renterEmail);
        RentalEntity rental = rentalRepository.findById(request.rentalId())
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.RENTAL_NOT_FOUND));
        if (!rental.getRenter().getId().equals(renter.getId()) || rental.getStatus() != RentalStatus.COMPLETED) {
            throw new CustomBusinessException(ErrorCodes.REVIEW_NOT_ALLOWED);
        }
        if (reviewRepository.existsByRentalId(rental.getId())) {
            throw new CustomBusinessException(ErrorCodes.REVIEW_EXISTS);
        }

        ReviewEntity review = new ReviewEntity();
        review.setRental(rental);
        review.setRating(request.rating());
        review.setComment(request.comment());
        return toResponse(reviewRepository.save(review));
    }

    private ReviewRes toResponse(ReviewEntity review) {
        return new ReviewRes(
            review.getId(),
            review.getRental().getId(),
            review.getRating(),
            review.getComment(),
            review.getCreatedAt()
        );
    }
}
