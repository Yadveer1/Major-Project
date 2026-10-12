package com.campusos.facility.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.facility.dto.FacilityDto;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import com.campusos.facility.service.FacilityService;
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
@RequestMapping("/api/v1/facilities")
@RequiredArgsConstructor
@Tag(name = "Facilities", description = "Classroom, lab, seminar hall, and auditorium facility catalog")
public class FacilityController {

    private final FacilityService facilityService;

    @GetMapping
    @Operation(summary = "Search campus facilities", description = "Filter facilities by type, capacity, building, and status")
    public ResponseEntity<ApiResponse<Page<FacilityDto.Response>>> searchFacilities(
            @RequestParam(required = false) FacilityType type,
            @RequestParam(required = false) FacilityStatus status,
            @RequestParam(required = false) String building,
            @RequestParam(required = false) Integer minCapacity,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {

        Page<FacilityDto.Response> page = facilityService.searchFacilities(
                type, status, building, minCapacity, query, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get facility details by ID")
    public ResponseEntity<ApiResponse<FacilityDto.Response>> getFacilityById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(facilityService.getFacilityById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create facility", description = "Add a new campus facility (Admins only)")
    public ResponseEntity<ApiResponse<FacilityDto.Response>> createFacility(
            @Valid @RequestBody FacilityDto.Request request) {
        FacilityDto.Response response = facilityService.createFacility(request);
        return new ResponseEntity<>(ApiResponse.created("Facility created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update facility", description = "Update facility details or status (Admins only)")
    public ResponseEntity<ApiResponse<FacilityDto.Response>> updateFacility(
            @PathVariable Long id,
            @Valid @RequestBody FacilityDto.Request request) {
        FacilityDto.Response response = facilityService.updateFacility(id, request);
        return ResponseEntity.ok(ApiResponse.success("Facility updated successfully", response));
    }
}
