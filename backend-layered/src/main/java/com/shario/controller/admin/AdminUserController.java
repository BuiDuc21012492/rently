package com.shario.controller.admin;

import com.shario.common.base.BaseController;
import com.shario.common.constants.MessageKeys;
import com.shario.common.constants.SystemConstants;
import com.shario.dto.request.admin.BanUserReq;
import com.shario.dto.response.common.ApiRes;
import com.shario.dto.response.common.PaginatedRes;
import com.shario.dto.response.user.UserRes;
import com.shario.service.UserService;
import jakarta.validation.Valid;
import java.util.Locale;
import java.util.UUID;
import org.springframework.context.MessageSource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin user-management endpoints.
 */
@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController extends BaseController {

    private final UserService userService;

    public AdminUserController(MessageSource messageSource, UserService userService) {
        super(messageSource);
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<ApiRes<PaginatedRes<UserRes>>> listUsers(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "" + SystemConstants.DEFAULT_PAGE_SIZE) int size,
        Locale locale
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(size, SystemConstants.MAX_PAGE_SIZE));
        return success(MessageKeys.ADMIN_USERS_SUCCESS, userService.listUsers(pageable), locale);
    }

    @PatchMapping("/{id}/ban")
    public ResponseEntity<ApiRes<UserRes>> updateBanStatus(
        @PathVariable UUID id,
        @Valid @RequestBody BanUserReq request,
        Locale locale
    ) {
        return success(
            MessageKeys.ADMIN_USER_BAN_SUCCESS,
            userService.updateBanStatus(id, request.banned()),
            locale
        );
    }
}
