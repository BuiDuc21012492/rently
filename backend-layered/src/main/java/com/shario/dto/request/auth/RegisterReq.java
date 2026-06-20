package com.shario.dto.request.auth;

import com.shario.common.constants.RegexConstants;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Registration request payload.
 */
public record RegisterReq(
    @NotBlank @Size(max = 120) String name,
    @Email @NotBlank String email,
    @Pattern(regexp = RegexConstants.PHONE) String phone,
    @Pattern(regexp = RegexConstants.PASSWORD) String password
) {
}
