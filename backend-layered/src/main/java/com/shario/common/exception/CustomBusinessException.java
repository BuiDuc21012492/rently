package com.shario.common.exception;

import com.shario.common.constants.ErrorCodes;

/**
 * Domain exception carrying a stable error code and localized message key.
 */
public class CustomBusinessException extends RuntimeException {

    private final ErrorCodes errorCode;

    public CustomBusinessException(ErrorCodes errorCode) {
        super(errorCode.getMessageKey());
        this.errorCode = errorCode;
    }

    public ErrorCodes getErrorCode() {
        return errorCode;
    }
}
