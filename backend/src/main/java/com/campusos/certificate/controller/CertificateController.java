package com.campusos.certificate.controller;

import com.campusos.certificate.dto.CertificateDto;
import com.campusos.certificate.service.CertificateService;
import com.campusos.common.response.ApiResponse;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/certificates")
@RequiredArgsConstructor
@Tag(name = "Certificates", description = "Digital certificates, credentials issuance, and public database-backed verification")
public class CertificateController {

    private final CertificateService certificateService;

    @GetMapping("/verify/{certificateNumber}")
    @Operation(summary = "Public certificate verification", description = "Public endpoint to verify authenticity of certificates without authentication. Returns safe verification details only.")
    public ResponseEntity<ApiResponse<CertificateDto.PublicVerificationResponse>> verifyCertificate(
            @PathVariable String certificateNumber) {
        CertificateDto.PublicVerificationResponse response = certificateService.verifyCertificate(certificateNumber);
        return ResponseEntity.ok(ApiResponse.success("Certificate successfully verified as authentic", response));
    }

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Issue certificate", description = "Issues a signed verified digital certificate to a student")
    public ResponseEntity<ApiResponse<CertificateDto.Response>> issueCertificate(
            @Valid @RequestBody CertificateDto.IssueRequest request,
            @CurrentUser UserPrincipal currentUser) {
        CertificateDto.Response response = certificateService.issueCertificate(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Certificate issued successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get my earned certificates", description = "Returns all credentials and certificates issued to current logged-in user")
    public ResponseEntity<ApiResponse<Page<CertificateDto.Response>>> getMyCertificates(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "issueDate") Pageable pageable) {
        Page<CertificateDto.Response> page = certificateService.getMyCertificates(currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/event/{eventId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get certificates issued for an event", description = "Returns list of certificates issued for a particular event")
    public ResponseEntity<ApiResponse<Page<CertificateDto.Response>>> getEventCertificates(
            @PathVariable Long eventId,
            @PageableDefault(size = 50) Pageable pageable) {
        Page<CertificateDto.Response> page = certificateService.getEventCertificates(eventId, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }
}
