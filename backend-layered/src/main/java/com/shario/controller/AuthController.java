package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.dto.request.auth.LoginReq;
import com.shario.dto.request.auth.RefreshTokenReq;
import com.shario.dto.request.auth.RegisterReq;
import com.shario.dto.response.auth.AuthRes;
import com.shario.dto.response.common.ApiRes;
import com.shario.service.AuthService;
import jakarta.validation.Valid;
import java.util.Locale;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Authentication endpoints.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController extends BaseController {

    private final AuthService authService;

    public AuthController(MessageSource messageSource, AuthService authService) {
        super(messageSource);
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiRes<AuthRes>> login(@Valid @RequestBody LoginReq request, Locale locale) {
        return success(MessageKeys.AUTH_LOGIN_SUCCESS, authService.login(request), locale);
    }

    @PostMapping("/register")
    public ResponseEntity<ApiRes<AuthRes>> register(@Valid @RequestBody RegisterReq request, Locale locale) {
        return success(MessageKeys.AUTH_REGISTER_SUCCESS, authService.register(request), locale);
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiRes<AuthRes>> refresh(@Valid @RequestBody RefreshTokenReq request, Locale locale) {
        return success(MessageKeys.AUTH_REFRESH_SUCCESS, authService.refreshToken(request.refreshToken()), locale);
    }
}
