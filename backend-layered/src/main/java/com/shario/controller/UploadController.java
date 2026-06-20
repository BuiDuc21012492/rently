package com.shario.controller;

import com.shario.common.base.BaseController;
import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.dto.response.common.ApiRes;
import com.shario.service.StorageService;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Endpoint for uploading product images.
 */
@RestController
@RequestMapping("/api/uploads")
public class UploadController extends BaseController {

    private final StorageService storageService;

    public UploadController(MessageSource messageSource, StorageService storageService) {
        super(messageSource);
        this.storageService = storageService;
    }

    @PostMapping("/product-images")
    public ResponseEntity<ApiRes<UploadRes>> uploadProductImages(
        @RequestParam(value = "files[]", required = false) List<MultipartFile> filesWithBrackets,
        @RequestParam(value = "files", required = false) List<MultipartFile> filesWithoutBrackets,
        Locale locale
    ) {
        List<MultipartFile> files = filesWithBrackets != null ? filesWithBrackets : filesWithoutBrackets;
        if (files == null || files.isEmpty()) {
            throw new CustomBusinessException(ErrorCodes.PRODUCT_UNAVAILABLE);
        }

        List<UploadImageRes> uploadedImages = new ArrayList<>();
        int idCounter = 1;
        for (MultipartFile file : files) {
            String url = storageService.store(file);
            uploadedImages.add(new UploadImageRes(idCounter++, url));
        }

        return success(
            "product.image.upload.success",
            new UploadRes(uploadedImages),
            locale
        );
    }

    public record UploadImageRes(int id, String url) {}
    public record UploadRes(List<UploadImageRes> images) {}
}
