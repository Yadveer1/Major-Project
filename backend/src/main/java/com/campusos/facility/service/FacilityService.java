package com.campusos.facility.service;

import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.facility.dto.FacilityDto;
import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import com.campusos.facility.repository.FacilityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FacilityService {

    private final FacilityRepository facilityRepository;

    @Transactional(readOnly = true)
    public Page<FacilityDto.Response> searchFacilities(
            FacilityType type, FacilityStatus status, String building, Integer minCapacity,
            String query, Pageable pageable) {
        return facilityRepository.searchFacilities(type, status, building, minCapacity, query, pageable)
                .map(FacilityDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public FacilityDto.Response getFacilityById(Long id) {
        Facility facility = getFacilityEntity(id);
        return FacilityDto.Response.fromEntity(facility);
    }

    @Transactional(readOnly = true)
    public Facility getFacilityEntity(Long id) {
        return facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility", "id", id));
    }

    @Transactional
    public FacilityDto.Response createFacility(FacilityDto.Request request) {
        Facility facility = Facility.builder()
                .name(request.getName().trim())
                .facilityType(request.getFacilityType())
                .building(request.getBuilding().trim())
                .floor(request.getFloor())
                .capacity(request.getCapacity())
                .description(request.getDescription())
                .equipment(request.getEquipment())
                .status(request.getStatus() != null ? request.getStatus() : FacilityStatus.AVAILABLE)
                .build();

        Facility saved = facilityRepository.save(facility);
        log.info("Created facility '{}' with capacity {}", saved.getName(), saved.getCapacity());
        return FacilityDto.Response.fromEntity(saved);
    }

    @Transactional
    public FacilityDto.Response updateFacility(Long id, FacilityDto.Request request) {
        Facility facility = getFacilityEntity(id);

        facility.setName(request.getName().trim());
        facility.setFacilityType(request.getFacilityType());
        facility.setBuilding(request.getBuilding().trim());
        facility.setFloor(request.getFloor());
        facility.setCapacity(request.getCapacity());
        facility.setDescription(request.getDescription());
        facility.setEquipment(request.getEquipment());
        if (request.getStatus() != null) {
            facility.setStatus(request.getStatus());
        }

        Facility updated = facilityRepository.save(facility);
        log.info("Updated facility id={}", id);
        return FacilityDto.Response.fromEntity(updated);
    }
}
