package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.common.utils.JwtUtils;
import com.shario.common.utils.PasswordEncoderUtils;
import com.shario.dto.request.auth.LoginReq;
import com.shario.dto.request.auth.RegisterReq;
import com.shario.dto.response.auth.AuthRes;
import com.shario.dto.response.user.UserRes;
import com.shario.entity.UserEntity;
import com.shario.entity.UserRole;
import com.shario.repository.UserRepository;
import com.shario.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication service implementation.
 */
@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoderUtils passwordEncoderUtils;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;

    public AuthServiceImpl(
        UserRepository userRepository,
        PasswordEncoderUtils passwordEncoderUtils,
        JwtUtils jwtUtils,
        AuthenticationManager authenticationManager
    ) {
        this.userRepository = userRepository;
        this.passwordEncoderUtils = passwordEncoderUtils;
        this.jwtUtils = jwtUtils;
        this.authenticationManager = authenticationManager;
    }

    @Override
    @Transactional(readOnly = true)
    public AuthRes login(LoginReq request) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );
        } catch (BadCredentialsException exception) {
            throw new CustomBusinessException(ErrorCodes.INVALID_CREDENTIALS);
        }

        UserEntity user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.INVALID_CREDENTIALS));
        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public AuthRes register(RegisterReq request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new CustomBusinessException(ErrorCodes.EMAIL_EXISTS);
        }

        UserEntity user = new UserEntity();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoderUtils.encode(request.password()));
        user.setRole(UserRole.USER);
        user.setBanned(false);

        return buildAuthResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthRes refreshToken(String refreshToken) {
        jwtUtils.validateToken(refreshToken);
        String email = jwtUtils.extractUsername(refreshToken);
        UserEntity user = userRepository.findByEmail(email)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.USER_NOT_FOUND));
        return buildAuthResponse(user);
    }

    private AuthRes buildAuthResponse(UserEntity user) {
        UserRes userRes = new UserRes(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            user.getAvatarUrl(),
            user.isBanned(),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
        return new AuthRes(
            jwtUtils.generateAccessToken(user.getEmail()),
            jwtUtils.generateRefreshToken(user.getEmail()),
            userRes
        );
    }
}
