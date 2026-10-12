package com.campusos.attachment.dto;

import com.campusos.attachment.model.Attachment;
import com.campusos.user.dto.UserDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class AttachmentDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String originalFilename;
        private String fileUrl;
        private String contentType;
        private Long sizeBytes;
        private UserDto.SummaryResponse uploadedBy;
        private String referenceType;
        private String referenceId;
        private Instant createdAt;

        public static Response fromEntity(Attachment entity) {
            return Response.builder()
                    .id(entity.getId())
                    .originalFilename(entity.getOriginalFilename())
                    .fileUrl(entity.getFileUrl())
                    .contentType(entity.getContentType())
                    .sizeBytes(entity.getSizeBytes())
                    .uploadedBy(UserDto.SummaryResponse.fromEntity(entity.getUploadedBy()))
                    .referenceType(entity.getReferenceType())
                    .referenceId(entity.getReferenceId())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }
}
