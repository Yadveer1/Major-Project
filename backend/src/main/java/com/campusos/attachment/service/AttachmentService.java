package com.campusos.attachment.service;

import com.campusos.attachment.dto.AttachmentDto;
import com.campusos.attachment.model.Attachment;
import com.campusos.attachment.repository.AttachmentRepository;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final StorageService storageService;
    private final UserRepository userRepository;

    @Transactional
    public AttachmentDto.Response uploadAttachment(
            MultipartFile file, String referenceType, String referenceId, UserPrincipal currentUser) {

        User uploader = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        String subDir = referenceType != null ? referenceType.toLowerCase() : "general";
        String storedFilename = storageService.storeFile(file, subDir);
        String fileUrl = "/api/v1/attachments/files/" + storedFilename + "?subDir=" + subDir;

        Attachment attachment = Attachment.builder()
                .originalFilename(file.getOriginalFilename())
                .storedFilename(storedFilename)
                .fileUrl(fileUrl)
                .contentType(file.getContentType())
                .sizeBytes(file.getSize())
                .uploadedBy(uploader)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .createdAt(Instant.now())
                .build();

        Attachment saved = attachmentRepository.save(attachment);
        log.info("Uploaded attachment id={} ({}) by {}", saved.getId(), saved.getOriginalFilename(), uploader.getEmail());
        return AttachmentDto.Response.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public Attachment getAttachmentEntity(Long id) {
        return attachmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment", "id", id));
    }

    public Resource loadFile(String storedFilename, String subDir) {
        return storageService.loadFileAsResource(storedFilename, subDir);
    }

    @Transactional(readOnly = true)
    public List<AttachmentDto.Response> getAttachmentsForReference(String referenceType, String referenceId) {
        return attachmentRepository.findAllByReferenceTypeAndReferenceId(referenceType, referenceId).stream()
                .map(AttachmentDto.Response::fromEntity)
                .toList();
    }
}
