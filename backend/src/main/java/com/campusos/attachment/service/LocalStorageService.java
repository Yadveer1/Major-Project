package com.campusos.attachment.service;

import com.campusos.common.exception.FileValidationException;
import com.campusos.common.exception.ResourceNotFoundException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
public class LocalStorageService implements StorageService {

    @Value("${app.storage.upload-dir:./uploads}")
    private String uploadDir;

    @Value("${app.storage.allowed-extensions:jpg,jpeg,png,pdf,doc,docx,zip}")
    private String allowedExtensions;

    @Value("${app.storage.max-file-size-bytes:15728640}")
    private long maxFileSizeBytes;

    private Path rootLocation;
    private Set<String> allowedExtensionSet;

    @PostConstruct
    public void init() {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.allowedExtensionSet = Arrays.stream(allowedExtensions.split(","))
                .map(s -> s.trim().toLowerCase())
                .collect(Collectors.toSet());

        try {
            Files.createDirectories(this.rootLocation);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize file storage directory at " + this.rootLocation, e);
        }
    }

    @Override
    public String storeFile(MultipartFile file, String subDirectory) {
        if (file.isEmpty()) {
            throw new FileValidationException("Cannot upload an empty file");
        }

        if (file.getSize() > maxFileSizeBytes) {
            throw new FileValidationException("File size exceeds maximum permitted limit (" + (maxFileSizeBytes / (1024 * 1024)) + "MB)");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");

        // Path Traversal Security Check
        if (originalFilename.contains("..") || originalFilename.contains("/") || originalFilename.contains("\\")) {
            throw new FileValidationException("Filename contains invalid path sequence: " + originalFilename);
        }

        String extension = getFileExtension(originalFilename).toLowerCase();
        if (!allowedExtensionSet.contains(extension)) {
            throw new FileValidationException("File extension '." + extension + "' is not permitted. Allowed: " + allowedExtensions);
        }

        String storedFilename = UUID.randomUUID().toString() + "." + extension;

        try {
            Path targetDir = (subDirectory != null && !subDirectory.isBlank())
                    ? this.rootLocation.resolve(subDirectory).normalize()
                    : this.rootLocation;

            // Security: Path Traversal defense
            if (!targetDir.startsWith(this.rootLocation)) {
                throw new FileValidationException("Cannot store file outside current storage root");
            }

            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(storedFilename).normalize();

            if (!targetFile.startsWith(this.rootLocation)) {
                throw new FileValidationException("Cannot store file outside current storage root");
            }

            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored file {} as {}", originalFilename, storedFilename);
            return storedFilename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file " + originalFilename, e);
        }
    }

    @Override
    public Resource loadFileAsResource(String storedFilename, String subDirectory) {
        try {
            Path targetDir = (subDirectory != null && !subDirectory.isBlank())
                    ? this.rootLocation.resolve(subDirectory).normalize()
                    : this.rootLocation;

            Path filePath = targetDir.resolve(storedFilename).normalize();

            // Path traversal defense
            if (!filePath.startsWith(this.rootLocation)) {
                throw new FileValidationException("Access denied: File path traversal attempt");
            }

            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new ResourceNotFoundException("File not found or unreadable: " + storedFilename);
            }
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("File not found: " + storedFilename);
        }
    }

    @Override
    public void deleteFile(String storedFilename, String subDirectory) {
        try {
            Path targetDir = (subDirectory != null && !subDirectory.isBlank())
                    ? this.rootLocation.resolve(subDirectory).normalize()
                    : this.rootLocation;

            Path filePath = targetDir.resolve(storedFilename).normalize();
            if (filePath.startsWith(this.rootLocation)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            log.warn("Could not delete file {}: {}", storedFilename, e.getMessage());
        }
    }

    private String getFileExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf('.');
        if (lastDotIndex > 0 && lastDotIndex < filename.length() - 1) {
            return filename.substring(lastDotIndex + 1);
        }
        return "";
    }
}
