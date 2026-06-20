package com.shario.dto.request.user;

import com.shario.common.constants.RegexConstants;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Current-user profile update request payload.
 */
public record UpdateUserReq(
    @NotBlank @Size(max = 120) String name,
    @Pattern(regexp = RegexConstants.PHONE) String phone,
    String avatarUrl
) {
}
