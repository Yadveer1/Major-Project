package com.campusos.club.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.club.dto.ClubDto;
import com.campusos.club.model.*;
import com.campusos.club.repository.*;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ForbiddenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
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
public class ClubService {

    private final ClubRepository clubRepository;
    private final ClubMemberRepository memberRepository;
    private final ClubRecruitmentRepository recruitmentRepository;
    private final ClubApplicationRepository applicationRepository;
    private final ClubTaskRepository taskRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<ClubDto.Response> searchClubs(Long deptId, Boolean active, String query, Pageable pageable) {
        return clubRepository.searchClubs(deptId, active, query, pageable)
                .map(club -> {
                    ClubDto.Response response = ClubDto.Response.fromEntity(club);
                    response.setMemberCount(memberRepository.countByClubIdAndActiveTrue(club.getId()));
                    return response;
                });
    }

    @Transactional(readOnly = true)
    public ClubDto.Response getClubById(Long id) {
        Club club = getClubEntity(id);
        ClubDto.Response response = ClubDto.Response.fromEntity(club);
        List<ClubMember> members = memberRepository.findAllByClubIdAndActiveTrue(id);
        response.setMembers(members.stream().map(ClubDto.MemberResponse::fromEntity).toList());
        response.setMemberCount(members.size());
        return response;
    }

    @Transactional(readOnly = true)
    public List<ClubDto.RecruitmentResponse> getRecruitments(Long clubId) {
        getClubEntity(clubId);
        return recruitmentRepository.findAllByClubIdAndOpenTrue(clubId).stream()
                .map(ClubDto.RecruitmentResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public List<ClubDto.ApplicationResponse> getApplications(Long recruitmentId, UserPrincipal currentUser) {
        ClubRecruitment recruitment = recruitmentRepository.findById(recruitmentId)
                .orElseThrow(() -> new ResourceNotFoundException("ClubRecruitment", "id", recruitmentId));
        validateClubCoordinatorAccess(recruitment.getClub(), currentUser);
        return applicationRepository.findAllByRecruitmentId(recruitmentId).stream()
                .map(ClubDto.ApplicationResponse::fromEntity).toList();
    }

    @Transactional
    public ClubDto.Response createClub(ClubDto.Request request, UserPrincipal currentUser) {
        if (clubRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new DuplicateResourceException("Club with code '" + request.getCode() + "' already exists");
        }

        Department dept = null;
        if (request.getDepartmentId() != null) {
            dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        User facultyCoord = null;
        if (request.getFacultyCoordinatorId() != null) {
            facultyCoord = userRepository.findById(request.getFacultyCoordinatorId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getFacultyCoordinatorId()));
        }

        User studentCoord = null;
        if (request.getStudentCoordinatorId() != null) {
            studentCoord = userRepository.findById(request.getStudentCoordinatorId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getStudentCoordinatorId()));
        }

        Club club = Club.builder()
                .name(request.getName().trim())
                .code(request.getCode().trim().toUpperCase())
                .description(request.getDescription())
                .department(dept)
                .facultyCoordinator(facultyCoord)
                .studentCoordinator(studentCoord)
                .logo(request.getLogo())
                .active(true)
                .build();

        Club saved = clubRepository.save(club);

        // If student coordinator assigned, register as club member with role COORDINATOR
        if (studentCoord != null) {
            ClubMember coordinatorMember = ClubMember.builder()
                    .club(saved)
                    .user(studentCoord)
                    .position("Student Coordinator")
                    .roleInClub(ClubMemberRole.COORDINATOR)
                    .active(true)
                    .build();
            memberRepository.save(coordinatorMember);
        }

        auditLogService.recordAction(currentUser.getEmail(), "CREATE_CLUB", "CLUB",
                saved.getId().toString(), null, "Created club " + saved.getName(), null);

        return ClubDto.Response.fromEntity(saved);
    }

    @Transactional
    public ClubDto.MemberResponse addMember(Long clubId, ClubDto.MemberAddRequest request, UserPrincipal currentUser) {
        Club club = getClubEntity(clubId);
        validateClubCoordinatorAccess(club, currentUser);

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));

        if (memberRepository.existsByClubIdAndUserId(clubId, request.getUserId())) {
            throw new DuplicateResourceException("User is already a member of this club");
        }

        ClubMember member = ClubMember.builder()
                .club(club)
                .user(user)
                .position(request.getPosition().trim())
                .roleInClub(request.getRoleInClub() != null ? request.getRoleInClub() : ClubMemberRole.MEMBER)
                .active(true)
                .build();

        ClubMember saved = memberRepository.save(member);
        return ClubDto.MemberResponse.fromEntity(saved);
    }

    @Transactional
    public ClubDto.RecruitmentResponse createRecruitment(Long clubId, ClubDto.RecruitmentCreateRequest request, UserPrincipal currentUser) {
        Club club = getClubEntity(clubId);
        validateClubCoordinatorAccess(club, currentUser);

        ClubRecruitment recruitment = ClubRecruitment.builder()
                .club(club)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .academicYear(request.getAcademicYear().trim())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .open(true)
                .build();

        ClubRecruitment saved = recruitmentRepository.save(recruitment);
        return ClubDto.RecruitmentResponse.fromEntity(saved);
    }

    @Transactional
    public ClubDto.ApplicationResponse applyForClub(Long recruitmentId, ClubDto.ApplicationCreateRequest request, UserPrincipal currentUser) {
        ClubRecruitment recruitment = recruitmentRepository.findById(recruitmentId)
                .orElseThrow(() -> new ResourceNotFoundException("ClubRecruitment", "id", recruitmentId));

        if (!recruitment.isOpen()) {
            throw new BadRequestException("This club recruitment drive is currently closed");
        }

        if (applicationRepository.existsByRecruitmentIdAndApplicantId(recruitmentId, currentUser.getId())) {
            throw new DuplicateResourceException("You have already submitted an application for this recruitment drive");
        }

        User applicant = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        ClubApplication application = ClubApplication.builder()
                .recruitment(recruitment)
                .applicant(applicant)
                .positionApplied(request.getPositionApplied().trim())
                .statement(request.getStatement())
                .status(ClubApplicationStatus.APPLIED)
                .build();

        ClubApplication saved = applicationRepository.save(application);
        return ClubDto.ApplicationResponse.fromEntity(saved);
    }

    @Transactional
    public ClubDto.ApplicationResponse decideApplication(Long applicationId, ClubDto.ApplicationDecisionRequest request, UserPrincipal currentUser) {
        ClubApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("ClubApplication", "id", applicationId));

        validateClubCoordinatorAccess(app.getRecruitment().getClub(), currentUser);

        app.setStatus(request.getStatus());
        app.setRemarks(request.getRemarks());
        ClubApplication updated = applicationRepository.save(app);

        // If selected, automatically add applicant to club members
        if (request.getStatus() == ClubApplicationStatus.SELECTED) {
            if (!memberRepository.existsByClubIdAndUserId(app.getRecruitment().getClub().getId(), app.getApplicant().getId())) {
                ClubMember newMember = ClubMember.builder()
                        .club(app.getRecruitment().getClub())
                        .user(app.getApplicant())
                        .position(app.getPositionApplied())
                        .roleInClub(ClubMemberRole.MEMBER)
                        .active(true)
                        .build();
                memberRepository.save(newMember);
            }
        }

        return ClubDto.ApplicationResponse.fromEntity(updated);
    }

    @Transactional
    public ClubDto.TaskResponse createTask(Long clubId, ClubDto.TaskCreateRequest request, UserPrincipal currentUser) {
        Club club = getClubEntity(clubId);
        validateClubCoordinatorAccess(club, currentUser);

        User createdBy = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        User assignedTo = null;
        if (request.getAssignedToId() != null) {
            assignedTo = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedToId()));
        }

        ClubTask task = ClubTask.builder()
                .club(club)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .assignedTo(assignedTo)
                .createdBy(createdBy)
                .deadline(request.getDeadline())
                .priority(request.getPriority() != null ? request.getPriority() : com.campusos.common.enums.Priority.MEDIUM)
                .status(ClubTaskStatus.TODO)
                .build();

        ClubTask saved = taskRepository.save(task);
        return ClubDto.TaskResponse.fromEntity(saved);
    }

    @Transactional
    public ClubDto.TaskResponse updateTaskStatus(Long taskId, ClubTaskStatus status, UserPrincipal currentUser) {
        ClubTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("ClubTask", "id", taskId));

        task.setStatus(status);
        ClubTask updated = taskRepository.save(task);
        return ClubDto.TaskResponse.fromEntity(updated);
    }

    @Transactional(readOnly = true)
    public List<ClubDto.TaskResponse> getClubTasks(Long clubId) {
        return taskRepository.findAllByClubId(clubId).stream()
                .map(ClubDto.TaskResponse::fromEntity)
                .toList();
    }

    private Club getClubEntity(Long id) {
        return clubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Club", "id", id));
    }

    private void validateClubCoordinatorAccess(Club club, UserPrincipal user) {
        if (user.getRole().equals(RoleType.SUPER_ADMIN.name()) || user.getRole().equals(RoleType.ADMIN.name())) {
            return;
        }

        boolean isCoordinator = (club.getStudentCoordinator() != null && club.getStudentCoordinator().getId().equals(user.getId())) ||
                (club.getFacultyCoordinator() != null && club.getFacultyCoordinator().getId().equals(user.getId()));

        if (!isCoordinator) {
            throw new ForbiddenException("You are not an authorized coordinator for club: " + club.getName());
        }
    }
}
