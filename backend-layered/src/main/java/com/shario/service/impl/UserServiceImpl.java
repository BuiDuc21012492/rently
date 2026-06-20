package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.request.user.UpdateUserReq;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.user.UserRes;
import com.shario.entity.UserEntity;
import com.shario.repository.UserRepository;
import com.shario.service.UserService;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * User service implementation.
 */
@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserEntity getEntityByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.USER_NOT_FOUND));
    }

    @Override
    @Transactional(readOnly = true)
    public UserRes getProfile(String email) {
        return toResponse(getEntityByEmail(email));
    }

    @Override
    @Transactional
    public UserRes updateProfile(String email, UpdateUserReq request) {
        UserEntity user = getEntityByEmail(email);
        user.setName(request.name());
        user.setPhone(request.phone());
        user.setAvatarUrl(request.avatarUrl());
        return toResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public PaginatedRes<UserRes> listUsers(Pageable pageable) {
        Page<UserEntity> users = userRepository.findAll(pageable);
        return new PaginatedRes<>(
            users.stream().map(this::toResponse).toList(),
            users.getNumber(),
            users.getSize(),
            users.getTotalElements(),
            users.getTotalPages()
        );
    }

    @Override
    @Transactional
    public UserRes updateBanStatus(UUID userId, boolean banned) {
        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomBusinessException(ErrorCodes.USER_NOT_FOUND));
        user.setBanned(banned);
        return toResponse(userRepository.save(user));
    }

    private UserRes toResponse(UserEntity user) {
        return new UserRes(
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
    }
}
