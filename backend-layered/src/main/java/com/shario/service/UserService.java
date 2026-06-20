package com.shario.service;

import com.shario.dto.request.user.UpdateUserReq;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.user.UserRes;
import com.shario.entity.UserEntity;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

/**
 * User profile and administration use cases.
 */
public interface UserService {

    UserEntity getEntityByEmail(String email);

    UserRes getProfile(String email);

    UserRes updateProfile(String email, UpdateUserReq request);

    PaginatedRes<UserRes> listUsers(Pageable pageable);

    UserRes updateBanStatus(UUID userId, boolean banned);
}
