package com.shario.dto.response.common;

import java.util.List;

/**
 * Pagination payload used inside ApiRes for list endpoints.
 */
public record PaginatedRes<T>(
    List<T> items,
    int page,
    int size,
    long totalItems,
    int totalPages
) {
}
