package com.shario.service.impl;

import com.shario.common.constants.ErrorCodes;
import com.shario.common.exception.CustomBusinessException;
import com.shario.service.StorageService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Local filesystem implementation of the storage abstraction.
 */
@Service
public class LocalStorageServiceImpl implements StorageService {

    private final Path root = Paths.get("uploads/products");

    public LocalStorageServiceImpl() {
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize local upload folder!", e);
        }
    }

    @Override
    public String store(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new CustomBusinessException(ErrorCodes.PRODUCT_UNAVAILABLE);
            }

            // 1. Format check: JPG, JPEG, PNG, WEBP
            String contentType = file.getContentType();
            if (contentType == null || (!contentType.equals("image/jpeg") &&
                !contentType.equals("image/png") &&
                !contentType.equals("image/webp"))) {
                throw new CustomBusinessException(ErrorCodes.INVALID_FILE_TYPE);
            }

            // 2. Size check: 5MB
            if (file.getSize() > 5 * 1024 * 1024) {
                throw new CustomBusinessException(ErrorCodes.FILE_TOO_LARGE);
            }

            // 3. Unique name: product_1735637384_a1b2c3.jpg
            String originalName = file.getOriginalFilename();
            String extension = "jpg";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf(".") + 1).toLowerCase();
            }

            // Double check extension safety
            if (!extension.equals("jpg") && !extension.equals("jpeg") && !extension.equals("png") && !extension.equals("webp")) {
                throw new CustomBusinessException(ErrorCodes.INVALID_FILE_TYPE);
            }

            String uniqueName = "product_" + (System.currentTimeMillis() / 1000) + "_" + UUID.randomUUID().toString().substring(0, 6) + "." + extension;
            Files.copy(file.getInputStream(), this.root.resolve(uniqueName));
            return "/uploads/products/" + uniqueName;
        } catch (Exception e) {
            if (e instanceof CustomBusinessException) {
                throw (CustomBusinessException) e;
            }
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }
}
