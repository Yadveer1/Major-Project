package com.campusos.attachment.controller;

import com.campusos.attachment.dto.AttachmentDto;
import com.campusos.attachment.service.AttachmentService;
import com.campusos.common.response.ApiResponse;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/attachments")
@RequiredArgsConstructor
@Tag(name = "Attachments", description = "Secure file uploads, attachments storage, and document streaming")
public class AttachmentController {

    private final AttachmentService attachmentService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Upload attachment", description = "Uploads a document or image with path traversal protection, size validation, and extension checking")
    public ResponseEntity<ApiResponse<AttachmentDto.Response>> uploadAttachment(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "referenceType", required = false) String referenceType,
            @RequestParam(value = "referenceId", required = false) String referenceId,
            @CurrentUser UserPrincipal currentUser) {

        AttachmentDto.Response response = attachmentService.uploadAttachment(file, referenceType, referenceId, currentUser);
        return new ResponseEntity<>(ApiResponse.created("File uploaded successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/files/{filename}")
    @Operation(summary = "Download/view file", description = "Streams the stored document or image safely")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable String filename,
            @RequestParam(value = "subDir", required = false) String subDir) {

        Resource resource = attachmentService.loadFile(filename, subDir);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    @GetMapping
    @Operation(summary = "List attachments for a record", description = "Finds all attachments linked to a complaint, request, or event")
    public ResponseEntity<ApiResponse<List<AttachmentDto.Response>>> getAttachments(
            @RequestParam String referenceType,
            @RequestParam String referenceId) {
        List<AttachmentDto.Response> list = attachmentService.getAttachmentsForReference(referenceType, referenceId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
