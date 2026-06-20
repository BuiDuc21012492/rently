package com.shario.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Storage service abstraction for uploaded assets.
 */
public interface StorageService {

    /**
     * Store an uploaded file in the active storage provider.
     *
     * @param file the uploaded file
     * @return the public URL path to the saved file
     */
    String store(MultipartFile file);
}
