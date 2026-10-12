package com.campusos.certificate.dto;

import com.campusos.certificate.model.Certificate;
import com.campusos.certificate.model.CertificateType;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

public class CertificateDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IssueRequest {
        @NotNull(message = "Student user ID is required")
        private Long studentId;

        @NotNull(message = "Event ID is required")
        private Long eventId;

        @NotNull(message = "Certificate type is required")
        private CertificateType certificateType;

        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PublicVerificationResponse {
        private String certificateNumber;
        private String recipientName;
        private String eventTitle;
        private String eventNumber;
        private CertificateType certificateType;
        private LocalDate issueDate;
        private String institution;
        private boolean verified;
        private String status;
        private Instant verifiedAt;

        public static PublicVerificationResponse fromEntity(Certificate cert) {
            return PublicVerificationResponse.builder()
                    .certificateNumber(cert.getCertificateNumber())
                    .recipientName(cert.getStudent().getName())
                    .eventTitle(cert.getEvent().getTitle())
                    .eventNumber(cert.getEvent().getEventNumber())
                    .certificateType(cert.getCertificateType())
                    .issueDate(cert.getIssueDate())
                    .institution(cert.getInstitution())
                    .verified(true)
                    .status("VALID_AUTHENTIC_CREDENTIAL")
                    .verifiedAt(Instant.now())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String certificateNumber;
        private UserDto.SummaryResponse student;
        private Long eventId;
        private String eventTitle;
        private String eventNumber;
        private CertificateType certificateType;
        private LocalDate issueDate;
        private String institution;
        private String verificationHash;
        private String description;
        private Instant createdAt;

        public static Response fromEntity(Certificate cert) {
            return Response.builder()
                    .id(cert.getId())
                    .certificateNumber(cert.getCertificateNumber())
                    .student(UserDto.SummaryResponse.fromEntity(cert.getStudent()))
                    .eventId(cert.getEvent().getId())
                    .eventTitle(cert.getEvent().getTitle())
                    .eventNumber(cert.getEvent().getEventNumber())
                    .certificateType(cert.getCertificateType())
                    .issueDate(cert.getIssueDate())
                    .institution(cert.getInstitution())
                    .verificationHash(cert.getVerificationHash())
                    .description(cert.getDescription())
                    .createdAt(cert.getCreatedAt())
                    .build();
        }
    }
}
