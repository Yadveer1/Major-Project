package com.campusos.user.dto;

import com.campusos.department.dto.DepartmentDto;
import com.campusos.user.model.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

public class UserDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryResponse {
        private Long id;
        private String publicId;
        private String name;
        private String email;
        private String phone;
        private RoleType role;
        private Long departmentId;
        private String departmentName;
        private String departmentCode;
        private UserStatus status;
        private String profileImage;

        public static SummaryResponse fromEntity(User user) {
            return SummaryResponse.builder()
                    .id(user.getId())
                    .publicId(user.getPublicId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .phone(user.getPhone())
                    .role(user.getRole().getName())
                    .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                    .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
                    .departmentCode(user.getDepartment() != null ? user.getDepartment().getCode() : null)
                    .status(user.getStatus())
                    .profileImage(user.getProfileImage())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetailResponse {
        private Long id;
        private String publicId;
        private String name;
        private String email;
        private String phone;
        private RoleType role;
        private DepartmentDto.Response department;
        private UserStatus status;
        private String profileImage;
        private Instant createdAt;
        private Instant lastLoginAt;
        private List<String> permissions;

        // Specific profiles if populated
        private StudentProfileDto studentProfile;
        private FacultyProfileDto facultyProfile;
        private StaffProfileDto staffProfile;

        public static DetailResponse fromEntity(User user,
                                                StudentProfile studentProfile,
                                                FacultyProfile facultyProfile,
                                                StaffProfile staffProfile) {
            List<String> perms = (user.getRole().getPermissions() != null)
                    ? user.getRole().getPermissions().stream().map(p -> p.getName().name()).toList()
                    : List.of();

            return DetailResponse.builder()
                    .id(user.getId())
                    .publicId(user.getPublicId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .phone(user.getPhone())
                    .role(user.getRole().getName())
                    .department(user.getDepartment() != null ? DepartmentDto.Response.fromEntity(user.getDepartment()) : null)
                    .status(user.getStatus())
                    .profileImage(user.getProfileImage())
                    .createdAt(user.getCreatedAt())
                    .lastLoginAt(user.getLastLoginAt())
                    .permissions(perms)
                    .studentProfile(studentProfile != null ? StudentProfileDto.fromEntity(studentProfile) : null)
                    .facultyProfile(facultyProfile != null ? FacultyProfileDto.fromEntity(facultyProfile) : null)
                    .staffProfile(staffProfile != null ? StaffProfileDto.fromEntity(staffProfile) : null)
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StudentProfileDto {
        private String rollNumber;
        private String registrationNumber;
        private String batch;
        private Integer semester;
        private String section;
        private Double cgpa;

        public static StudentProfileDto fromEntity(StudentProfile p) {
            return StudentProfileDto.builder()
                    .rollNumber(p.getRollNumber())
                    .registrationNumber(p.getRegistrationNumber())
                    .batch(p.getBatch())
                    .semester(p.getSemester())
                    .section(p.getSection())
                    .cgpa(p.getCgpa())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FacultyProfileDto {
        private String employeeId;
        private String designation;
        private String qualification;
        private String specialization;

        public static FacultyProfileDto fromEntity(FacultyProfile p) {
            return FacultyProfileDto.builder()
                    .employeeId(p.getEmployeeId())
                    .designation(p.getDesignation())
                    .qualification(p.getQualification())
                    .specialization(p.getSpecialization())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StaffProfileDto {
        private String employeeId;
        private String designation;
        private String shift;

        public static StaffProfileDto fromEntity(StaffProfile p) {
            return StaffProfileDto.builder()
                    .employeeId(p.getEmployeeId())
                    .designation(p.getDesignation())
                    .shift(p.getShift())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @NotBlank(message = "Name is required")
        private String name;
        private String phone;
        private String profileImage;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        private UserStatus status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoleUpdateRequest {
        private RoleType role;
        private Long departmentId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PasswordChangeRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 8, max = 64, message = "Password must be at least 8 characters")
        private String newPassword;
    }
}
