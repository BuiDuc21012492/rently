package com.shario.service;

import com.shario.dto.request.auth.LoginReq;
import com.shario.dto.request.auth.RegisterReq;
import com.shario.dto.response.auth.AuthRes;

/**
 * Authentication use cases.
 */
public interface AuthService {

    AuthRes login(LoginReq request);

    AuthRes register(RegisterReq request);

    AuthRes refreshToken(String refreshToken);
}
