package com.campusos.config;

import com.campusos.common.enums.Priority;
import com.campusos.complaint.model.ComplaintCategory;
import com.campusos.complaint.repository.ComplaintCategoryRepository;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import com.campusos.facility.repository.FacilityRepository;
import com.campusos.sla.model.SlaPolicy;
import com.campusos.sla.repository.SlaPolicyRepository;
import com.campusos.service_request.model.ServiceType;
import com.campusos.service_request.repository.ServiceTypeRepository;
import com.campusos.user.model.*;
import com.campusos.user.repository.PermissionRepository;
import com.campusos.user.repository.RoleRepository;
import com.campusos.user.repository.StudentProfileRepository;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Component
@Order(10)
@RequiredArgsConstructor
public class DatabaseDataInitializer implements ApplicationRunner {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final SlaPolicyRepository slaPolicyRepository;
    private final FacilityRepository facilityRepository;
    private final PasswordEncoder passwordEncoder;
    private final ServiceTypeRepository serviceTypeRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("Checking initial system seed data in database...");

        // 1. Seed Roles
        Map<RoleType, Role> roleMap = new EnumMap<>(RoleType.class);
        for (RoleType type : RoleType.values()) {
            Role role = roleRepository.findByName(type).orElseGet(() ->
                    roleRepository.save(Role.builder()
                            .name(type)
                            .description(type.name() + " role")
                            .build()));
            roleMap.put(type, role);
        }

        // 2. Seed Permissions
        Set<Permission> allPermissions = new HashSet<>();
        for (PermissionType permType : PermissionType.values()) {
            Permission perm = permissionRepository.findByName(permType)
                    .orElseGet(() -> permissionRepository.save(Permission.builder()
                            .name(permType)
                            .description("Permission for " + permType.name())
                            .build()));
            allPermissions.add(perm);
        }

        // Assign all permissions to SUPER_ADMIN & ADMIN
        Role adminRole = roleMap.get(RoleType.ADMIN);
        if (adminRole.getPermissions() == null || adminRole.getPermissions().isEmpty()) {
            adminRole.setPermissions(allPermissions);
            roleRepository.save(adminRole);
        }

        // 3. Seed Departments
        Department adminDept = getOrCreateDept("ADMIN", "Central Administration", "Main Building 1st Floor");
        Department cseDept = getOrCreateDept("CSE", "Computer Science & Engineering", "CS Block");
        Department eceDept = getOrCreateDept("ECE", "Electronics & Communication", "Tech Tower");
        Department mechDept = getOrCreateDept("MECH", "Mechanical Engineering", "Workshop Complex");
        Department maintenanceDept = getOrCreateDept("MAINTENANCE", "Campus Facilities & Maintenance", "Service Block");
        Department securityDept = getOrCreateDept("SECURITY", "Campus Security Operations", "Main Gate");
        Department itSupportDept = getOrCreateDept("IT_SUPPORT", "Information Technology Support", "IT Center");

        if (serviceTypeRepository.count() == 0) {
            serviceTypeRepository.saveAll(List.of(
                    ServiceType.builder().code("BONAFIDE").name("Bonafide certificate").targetDepartment(adminDept).build(),
                    ServiceType.builder().code("ID_CARD").name("Student ID card").targetDepartment(adminDept).build(),
                    ServiceType.builder().code("NOC").name("No objection certificate").targetDepartment(adminDept).build(),
                    ServiceType.builder().code("LEAVE").name("Leave approval").targetDepartment(adminDept).build()));
        }

        // 4. Seed SLA Policies
        seedSlaPolicy(Priority.CRITICAL, 4, 2);
        seedSlaPolicy(Priority.HIGH, 24, 12);
        seedSlaPolicy(Priority.MEDIUM, 48, 24);
        seedSlaPolicy(Priority.LOW, 72, 36);

        // 5. Seed Complaint Categories
        seedCategory("WATER", "Water & Plumbing", "Plumbing leaks, drinking water issues", maintenanceDept);
        seedCategory("ELECTRICAL", "Electrical & Lighting", "Power outages, switchboard sparks, lights", maintenanceDept);
        seedCategory("SECURITY", "Campus Security", "Theft, unauthorized entry, physical safety", securityDept);
        seedCategory("IT_NETWORK", "IT & Network Connectivity", "WiFi drops, LAN faults, server reachability", itSupportDept);
        seedCategory("CLEANLINESS", "Sanitation & Housekeeping", "Garbage collection, restroom hygiene", maintenanceDept);
        seedCategory("INFRASTRUCTURE", "Classroom & Furniture", "Broken benches, podiums, doors", maintenanceDept);
        seedCategory("EQUIPMENT", "Lab Equipment", "Projectors, computers, oscilloscope issues", itSupportDept);
        seedCategory("OTHER", "General Campus Inquiries", "Other university operational grievances", adminDept);

        // 6. Seed Demo Users (Password@123)
        String encodedPassword = passwordEncoder.encode("Password@123");

        seedUser("superadmin@campusos.internal", "Campus Super Administrator", roleMap.get(RoleType.SUPER_ADMIN), adminDept, encodedPassword);
        seedUser("admin@campusos.internal", "Campus Operations Administrator", roleMap.get(RoleType.ADMIN), adminDept, encodedPassword);
        seedUser("hod.cse@campusos.internal", "Dr. A. K. Sharma (HOD CSE)", roleMap.get(RoleType.HOD), cseDept, encodedPassword);
        seedUser("faculty.cse@campusos.internal", "Prof. Sunita Rao", roleMap.get(RoleType.FACULTY), cseDept, encodedPassword);
        seedUser("staff.it@campusos.internal", "Vikram Singh (IT Tech)", roleMap.get(RoleType.STAFF), itSupportDept, encodedPassword);

        User student1 = seedUser("student1@campusos.internal", "Aarav Patel", roleMap.get(RoleType.STUDENT), cseDept, encodedPassword);
        if (student1 != null && studentProfileRepository.findByUserId(student1.getId()).isEmpty()) {
            studentProfileRepository.save(StudentProfile.builder()
                    .user(student1)
                    .rollNumber("2023CSE001")
                    .batch("2023-2027")
                    .semester(4)
                    .section("A")
                    .build());
        }

        User student2 = seedUser("student2@campusos.internal", "Priya Verma", roleMap.get(RoleType.STUDENT), mechDept, encodedPassword);
        if (student2 != null && studentProfileRepository.findByUserId(student2.getId()).isEmpty()) {
            studentProfileRepository.save(StudentProfile.builder()
                    .user(student2)
                    .rollNumber("2023MECH014")
                    .batch("2023-2027")
                    .semester(4)
                    .section("B")
                    .build());
        }

        // 7. Seed Facilities
        seedFacility("Main University Auditorium", FacilityType.AUDITORIUM, "Admin Complex", "Ground Floor", 600);
        seedFacility("Seminar Hall 1", FacilityType.SEMINAR_HALL, "CS Block", "1st Floor", 150);
        seedFacility("Computer Lab 3", FacilityType.LABORATORY, "IT Center", "2nd Floor", 60);

        log.info("System seed data verification completed successfully.");
    }

    private Department getOrCreateDept(String code, String name, String building) {
        return departmentRepository.findByCodeIgnoreCase(code).orElseGet(() ->
                departmentRepository.save(Department.builder()
                        .code(code)
                        .name(name)
                        .building(building)
                        .build()));
    }

    private void seedSlaPolicy(Priority priority, int targetHours, int escalationHours) {
        if (slaPolicyRepository.findByPriority(priority).isEmpty()) {
            slaPolicyRepository.save(SlaPolicy.builder()
                    .priority(priority)
                    .targetResolutionHours(targetHours)
                    .warningThresholdPercent(75)
                    .build());
        }
    }

    private void seedCategory(String code, String name, String description, Department dept) {
        if (categoryRepository.findByCodeIgnoreCase(code).isEmpty()) {
            categoryRepository.save(ComplaintCategory.builder()
                    .code(code)
                    .name(name)
                    .description(description)
                    .defaultDepartment(dept)
                    .active(true)
                    .build());
        }
    }

    private User seedUser(String email, String name, Role role, Department dept, String encodedPassword) {
        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            return userRepository.findByEmailIgnoreCase(email).get();
        }
        return userRepository.save(User.builder()
                .publicId("usr-" + UUID.randomUUID().toString().substring(0, 8))
                .name(name)
                .email(email)
                .passwordHash(encodedPassword)
                .role(role)
                .department(dept)
                .status(UserStatus.ACTIVE)
                .build());
    }

    private void seedFacility(String name, FacilityType type, String building, String floor, int capacity) {
        if (facilityRepository.findAll().stream().noneMatch(f -> f.getName().equalsIgnoreCase(name))) {
            facilityRepository.save(Facility.builder()
                    .name(name)
                    .facilityType(type)
                    .building(building)
                    .floor(floor)
                    .capacity(capacity)
                    .status(FacilityStatus.AVAILABLE)
                    .build());
        }
    }
}
