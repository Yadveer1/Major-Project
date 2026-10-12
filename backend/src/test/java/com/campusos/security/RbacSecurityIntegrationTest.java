package com.campusos.security;

import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import com.campusos.user.repository.RoleRepository;
import com.campusos.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Integration Tests - RBAC Security Enforcement")
class RbacSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    private String studentToken;
    private String adminToken;

    @BeforeEach
    void setUp() {
        Role studentRole = roleRepository.findByName(RoleType.STUDENT).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.STUDENT).build()));

        Role adminRole = roleRepository.findByName(RoleType.ADMIN).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.ADMIN).build()));

        User student = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Alice Student")
                .email("alice.student." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("pass")
                .role(studentRole)
                .status(UserStatus.ACTIVE)
                .build());

        User admin = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Admin User")
                .email("admin." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("pass")
                .role(adminRole)
                .status(UserStatus.ACTIVE)
                .build());

        studentToken = jwtTokenProvider.generateAccessToken(UserPrincipal.create(student));
        adminToken = jwtTokenProvider.generateAccessToken(UserPrincipal.create(admin));
    }

    @Test
    @DisplayName("Unauthenticated request to protected admin endpoint returns 401 Unauthorized")
    void testUnauthenticatedAccessRejected() throws Exception {
        mockMvc.perform(get("/api/v1/audit-logs")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Student token attempting to access admin-only audit logs returns 403 Forbidden")
    void testStudentAccessToAdminEndpointForbidden() throws Exception {
        mockMvc.perform(get("/api/v1/audit-logs")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("Admin token accessing audit logs succeeds with 200 OK")
    void testAdminAccessToAdminEndpointAllowed() throws Exception {
        mockMvc.perform(get("/api/v1/audit-logs")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
