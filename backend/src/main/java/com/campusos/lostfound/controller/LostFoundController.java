package com.campusos.lostfound.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.lostfound.dto.LostFoundDto;
import com.campusos.lostfound.model.ItemType;
import com.campusos.lostfound.model.LostFoundStatus;
import com.campusos.lostfound.service.LostFoundService;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/lost-found")
@RequiredArgsConstructor
@Tag(name = "Lost & Found", description = "Report lost or found property, submit claims, and record verified handovers")
public class LostFoundController {

    private final LostFoundService lostFoundService;

    @GetMapping
    @Operation(summary = "Search lost and found items", description = "Public/authenticated listing of reported items with filters")
    public ResponseEntity<ApiResponse<Page<LostFoundDto.ItemResponse>>> searchItems(
            @RequestParam(required = false) ItemType type,
            @RequestParam(required = false) LostFoundStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {

        Page<LostFoundDto.ItemResponse> page = lostFoundService.searchItems(type, status, category, query, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get item details by ID")
    public ResponseEntity<ApiResponse<LostFoundDto.ItemResponse>> getItemById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(lostFoundService.getItemById(id)));
    }

    @PostMapping
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Report lost or found item", description = "Reports an item lost or found on campus")
    public ResponseEntity<ApiResponse<LostFoundDto.ItemResponse>> reportItem(
            @Valid @RequestBody LostFoundDto.ItemCreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        LostFoundDto.ItemResponse response = lostFoundService.reportItem(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Item reported successfully", response), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update item status", description = "Update status of reported item")
    public ResponseEntity<ApiResponse<LostFoundDto.ItemResponse>> updateItemStatus(
            @PathVariable Long id,
            @RequestParam LostFoundStatus status,
            @CurrentUser UserPrincipal currentUser) {
        LostFoundDto.ItemResponse response = lostFoundService.updateItemStatus(id, status, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Item status updated successfully", response));
    }

    @PostMapping("/{id}/claims")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Submit claim for found item", description = "User submits evidence of ownership to claim a found item")
    public ResponseEntity<ApiResponse<LostFoundDto.ClaimResponse>> submitClaim(
            @PathVariable Long id,
            @Valid @RequestBody LostFoundDto.ClaimCreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        LostFoundDto.ClaimResponse response = lostFoundService.submitClaim(id, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Claim submitted successfully and placed under review", response), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/claims")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get claims for item", description = "Lists claims filed against a found item for staff verification")
    public ResponseEntity<ApiResponse<List<LostFoundDto.ClaimResponse>>> getItemClaims(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(lostFoundService.getItemClaims(id)));
    }

    @PatchMapping("/claims/{claimId}/decision")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Approve or reject claim", description = "Verifies claim evidence and marks item as returned")
    public ResponseEntity<ApiResponse<LostFoundDto.ClaimResponse>> decideClaim(
            @PathVariable Long claimId,
            @Valid @RequestBody LostFoundDto.ClaimDecisionRequest request,
            @CurrentUser UserPrincipal currentUser) {
        LostFoundDto.ClaimResponse response = lostFoundService.decideClaim(claimId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Claim decision processed successfully", response));
    }
}
