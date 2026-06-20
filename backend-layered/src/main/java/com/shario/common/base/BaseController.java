package com.shario.common.base;

import com.shario.dto.response.common.ApiRes;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;

import java.util.Locale;

/**
 * Shared controller helpers for localized ApiRes responses.
 */
public abstract class BaseController {

    private final MessageSource messageSource;

    protected BaseController(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    protected <T> ResponseEntity<ApiRes<T>> success(String messageKey, T data, Locale locale) {
        return ResponseEntity.ok(ApiRes.ok(message(messageKey, locale), data));
    }

    protected String message(String messageKey, Locale locale) {
        return messageSource.getMessage(messageKey, null, locale);
    }
}
