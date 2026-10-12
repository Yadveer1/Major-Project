package com.campusos.department.service;

import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.department.model.Department;
import com.campusos.department.model.DepartmentStatus;
import com.campusos.department.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Transactional(readOnly = true)
    public Page<DepartmentDto.Response> getDepartments(DepartmentStatus status, Pageable pageable) {
        Page<Department> departments = (status != null)
                ? departmentRepository.findAllByStatus(status, pageable)
                : departmentRepository.findAll(pageable);
        return departments.map(DepartmentDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public List<DepartmentDto.Response> getActiveDepartments() {
        return departmentRepository.findAllByStatus(DepartmentStatus.ACTIVE)
                .stream()
                .map(DepartmentDto.Response::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentDto.Response getDepartmentById(Long id) {
        Department department = getDepartmentEntity(id);
        return DepartmentDto.Response.fromEntity(department);
    }

    @Transactional(readOnly = true)
    public Department getDepartmentEntity(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
    }

    @Transactional
    public DepartmentDto.Response createDepartment(DepartmentDto.Request request) {
        if (departmentRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new DuplicateResourceException("Department with code '" + request.getCode() + "' already exists");
        }

        Department department = Department.builder()
                .code(request.getCode().trim().toUpperCase())
                .name(request.getName().trim())
                .description(request.getDescription())
                .building(request.getBuilding())
                .status(DepartmentStatus.ACTIVE)
                .build();

        Department saved = departmentRepository.save(department);
        log.info("Created department '{}' with code '{}'", saved.getName(), saved.getCode());
        return DepartmentDto.Response.fromEntity(saved);
    }

    @Transactional
    public DepartmentDto.Response updateDepartment(Long id, DepartmentDto.Request request) {
        Department department = getDepartmentEntity(id);

        if (!department.getCode().equalsIgnoreCase(request.getCode().trim()) &&
                departmentRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new DuplicateResourceException("Department with code '" + request.getCode() + "' already exists");
        }

        department.setCode(request.getCode().trim().toUpperCase());
        department.setName(request.getName().trim());
        department.setDescription(request.getDescription());
        department.setBuilding(request.getBuilding());

        Department updated = departmentRepository.save(department);
        log.info("Updated department id={}", id);
        return DepartmentDto.Response.fromEntity(updated);
    }

    @Transactional
    public DepartmentDto.Response updateDepartmentStatus(Long id, DepartmentStatus status) {
        Department department = getDepartmentEntity(id);
        department.setStatus(status);
        Department updated = departmentRepository.save(department);
        log.info("Updated department id={} status to {}", id, status);
        return DepartmentDto.Response.fromEntity(updated);
    }
}
