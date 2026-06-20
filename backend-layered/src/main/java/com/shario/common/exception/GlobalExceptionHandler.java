package com.shario.common.exception;

import com.shario.common.constants.MessageKeys;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.common.ErrorDetailRes;
import jakarta.validation.ConstraintViolationException;
import java.util.List;
import java.util.Locale;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Centralized conversion from exceptions to localized ApiRes responses.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private final MessageSource messageSource;

    public GlobalExceptionHandler(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    @ExceptionHandler(CustomBusinessException.class)
    public ResponseEntity<ApiRes<Void>> handleBusiness(CustomBusinessException exception, Locale locale) {
        String message = messageSource.getMessage(exception.getErrorCode().getMessageKey(), null, locale);
        return ResponseEntity
            .status(exception.getErrorCode().getHttpStatus())
            .body(ApiRes.fail(message, null));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiRes<List<ErrorDetailRes>>> handleValidation(
        MethodArgumentNotValidException exception,
        Locale locale
    ) {
        List<ErrorDetailRes> details = exception.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(error -> new ErrorDetailRes(error.getField(), error.getDefaultMessage()))
            .toList();
        return ResponseEntity
            .badRequest()
            .body(ApiRes.fail(messageSource.getMessage(MessageKeys.ERROR_VALIDATION, null, locale), details));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiRes<Void>> handleConstraint(ConstraintViolationException exception, Locale locale) {
        return ResponseEntity
            .badRequest()
            .body(ApiRes.fail(messageSource.getMessage(MessageKeys.ERROR_VALIDATION, null, locale), null));
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiRes<Void>> handleAuthentication(AuthenticationException exception, Locale locale) {
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(ApiRes.fail(messageSource.getMessage(MessageKeys.ERROR_UNAUTHORIZED, null, locale), null));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiRes<Void>> handleAccessDenied(AccessDeniedException exception, Locale locale) {
        return ResponseEntity
            .status(HttpStatus.FORBIDDEN)
            .body(ApiRes.fail(messageSource.getMessage("error.forbidden", null, locale), null));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiRes<Void>> handleUnexpected(Exception exception, Locale locale) {
        exception.printStackTrace();
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ApiRes.fail(messageSource.getMessage(MessageKeys.ERROR_INTERNAL, null, locale), null));
    }
}
