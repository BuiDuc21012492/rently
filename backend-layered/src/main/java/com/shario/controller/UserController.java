package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.request.user.UpdateUserReq;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.user.UserRes;
import com.shario.service.UserService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.Locale;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Current-user profile endpoints.
 */
@RestController
@RequestMapping("/api/users")
public class UserController extends BaseController {

    private final UserService userService;

    public UserController(MessageSource messageSource, UserService userService) {
        super(messageSource);
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiRes<UserRes>> getProfile(Principal principal, Locale locale) {
        return success(MessageKeys.USER_PROFILE_SUCCESS, userService.getProfile(principal.getName()), locale);
    }

    @PutMapping("/me")
    public ResponseEntity<ApiRes<UserRes>> updateProfile(
        Principal principal,
        @Valid @RequestBody UpdateUserReq request,
        Locale locale
    ) {
        return success(MessageKeys.USER_UPDATE_SUCCESS, userService.updateProfile(principal.getName(), request), locale);
    }
}
