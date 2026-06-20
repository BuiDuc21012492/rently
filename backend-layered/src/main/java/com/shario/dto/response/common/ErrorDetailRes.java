package com.shario.dto.response.common;

/**
 * Field-level validation error payload.
 */
public record ErrorDetailRes(
    String field,
    String message
) {
}
