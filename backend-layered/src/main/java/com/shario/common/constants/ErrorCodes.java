package com.shario.common.constants;

import org.springframework.http.HttpStatus;

/**
 * Stable business error codes mapped to localized message keys.
 */
public enum ErrorCodes {
    USER_NOT_FOUND("error.user_not_found", HttpStatus.NOT_FOUND),
    EMAIL_EXISTS("error.email_exists", HttpStatus.CONFLICT),
    INVALID_CREDENTIALS("error.invalid_credentials", HttpStatus.UNAUTHORIZED),
    PRODUCT_NOT_FOUND("error.product_not_found", HttpStatus.NOT_FOUND),
    PRODUCT_UNAVAILABLE("error.product_unavailable", HttpStatus.BAD_REQUEST),
    RENTAL_NOT_FOUND("error.rental_not_found", HttpStatus.NOT_FOUND),
    PAYMENT_NOT_FOUND("error.payment_not_found", HttpStatus.NOT_FOUND),
    RENTAL_DATE_CONFLICT("error.rental_date_conflict", HttpStatus.CONFLICT),
    INVALID_RENTAL_DATE("error.invalid_rental_date", HttpStatus.BAD_REQUEST),
    INVALID_RENTAL_STATUS("error.invalid_rental_status", HttpStatus.BAD_REQUEST),
    REVIEW_NOT_ALLOWED("error.review_not_allowed", HttpStatus.BAD_REQUEST),
    REVIEW_EXISTS("error.review_exists", HttpStatus.CONFLICT),
    INVALID_FILE_TYPE("error.invalid_file_type", HttpStatus.BAD_REQUEST),
    FILE_TOO_LARGE("error.file_too_large", HttpStatus.BAD_REQUEST),
    MAX_IMAGES_EXCEEDED("error.max_images_exceeded", HttpStatus.BAD_REQUEST),
    FORBIDDEN("error.forbidden", HttpStatus.FORBIDDEN);

    private final String messageKey;
    private final HttpStatus httpStatus;

    ErrorCodes(String messageKey, HttpStatus httpStatus) {
        this.messageKey = messageKey;
        this.httpStatus = httpStatus;
    }

    public String getMessageKey() {
        return messageKey;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
