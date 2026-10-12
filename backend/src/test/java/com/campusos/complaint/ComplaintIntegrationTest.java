package com.campusos.complaint;

import com.campusos.complaint.dto.ComplaintDto;
import com.campusos.complaint.model.ComplaintCategory;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.repository.ComplaintCategoryRepository;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.JwtTokenProvider;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import com.campusos.user.repository.RoleRepository;
import com.campusos.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Integration Tests - Complaint Lifecycle and Workflow")
class ComplaintIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private ComplaintCategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    private String studentToken;
    private String adminToken;
    private Department maintenanceDept;

    @BeforeEach
    void setUp() {
        Role studentRole = roleRepository.findByName(RoleType.STUDENT).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.STUDENT).build()));

        Role adminRole = roleRepository.findByName(RoleType.ADMIN).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.ADMIN).build()));

        maintenanceDept = departmentRepository.findByCodeIgnoreCase("MAINTENANCE").orElseGet(() ->
                departmentRepository.save(Department.builder()
                        .name("Campus Maintenance")
                        .code("MAINTENANCE")
                        .description("Facilities and maintenance")
                        .build()));

        categoryRepository.findByCodeIgnoreCase("WATER").orElseGet(() ->
                categoryRepository.save(ComplaintCategory.builder()
                        .name("Water & Plumbing")
                        .code("WATER")
                        .description("Plumbing and water supply issues")
                        .defaultDepartment(maintenanceDept)
                        .active(true)
                        .build()));

        User student = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Complaint Student")
                .email("complaint.student." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("pass")
                .role(studentRole)
                .status(UserStatus.ACTIVE)
                .build());

        User admin = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Complaint Admin")
                .email("complaint.admin." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("pass")
                .role(adminRole)
                .status(UserStatus.ACTIVE)
                .build());

        studentToken = jwtTokenProvider.generateAccessToken(UserPrincipal.create(student));
        adminToken = jwtTokenProvider.generateAccessToken(UserPrincipal.create(admin));
    }

    @Test
    @DisplayName("Complete Complaint Flow: File -> Auto-Classify -> Assign -> Resolve -> Inspect Details")
    void testCompleteComplaintWorkflow() throws Exception {
        // 1. Student files complaint with water leakage keywords
        ComplaintDto.CreateRequest createReq = ComplaintDto.CreateRequest.builder()
                .title("Water pipe leaking continuously")
                .description("Severe water overflow and leaking pipe in 2nd floor restroom")
                .location("Hostel Block B 2nd Floor")
                .build();

        MvcResult createResult = mockMvc.perform(post("/api/v1/complaints")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.complaintNumber").isNotEmpty())
                .andExpect(jsonPath("$.data.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.data.category.code").value("WATER"))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long complaintId = createdJson.path("data").path("id").asLong();
        String complaintNumber = createdJson.path("data").path("complaintNumber").asText();

        assertNotNull(complaintNumber);
        assertTrue(complaintNumber.startsWith("CMP-"));

        // 2. Admin assigns complaint to Maintenance Department
        ComplaintDto.AssignRequest assignReq = ComplaintDto.AssignRequest.builder()
                .departmentId(maintenanceDept.getId())
                .remarks("Assigned to emergency plumbing team")
                .build();

        mockMvc.perform(patch("/api/v1/complaints/" + complaintId + "/assign")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(assignReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("ASSIGNED"));

        // 3. Admin updates status to RESOLVED
        ComplaintDto.StatusUpdateRequest resolveReq = ComplaintDto.StatusUpdateRequest.builder()
                .status(ComplaintStatus.RESOLVED)
                .note("Replaced damaged valve and sealed pipe junction")
                .build();

        mockMvc.perform(patch("/api/v1/complaints/" + complaintId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resolveReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.resolutionNote").value("Replaced damaged valve and sealed pipe junction"));

        // 4. Retrieve complaint by ID and verify timeline progression
        mockMvc.perform(get("/api/v1/complaints/" + complaintId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(complaintId))
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.timeline").isArray());
    }
}
