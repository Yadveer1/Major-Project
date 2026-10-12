package com.campusos.attachment.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    String storeFile(MultipartFile file, String subDirectory);
    Resource loadFileAsResource(String storedFilename, String subDirectory);
    void deleteFile(String storedFilename, String subDirectory);
}
