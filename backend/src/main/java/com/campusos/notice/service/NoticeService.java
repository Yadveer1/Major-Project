package com.campusos.notice.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.enums.Priority;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.notice.dto.NoticeDto;
import com.campusos.notice.model.Notice;
import com.campusos.notice.model.NoticeStatus;
import com.campusos.notice.model.NoticeTargetAudience;
import com.campusos.notice.repository.NoticeRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<NoticeDto.Response> getVisibleNotices(UserPrincipal currentUser, Pageable pageable) {
        NoticeTargetAudience audience = null;
        Long deptId = null;

        if (currentUser != null) {
            String role = currentUser.getRole();
            if (role.equals(RoleType.STUDENT.name())) {
                audience = NoticeTargetAudience.ALL;
            } else if (role.equals(RoleType.FACULTY.name())) {
                audience = NoticeTargetAudience.FACULTY;
            } else if (role.equals(RoleType.STAFF.name())) {
                audience = NoticeTargetAudience.STAFF;
            }
            deptId = currentUser.getDepartmentId();
        }

        return noticeRepository.findVisibleNotices(
                NoticeStatus.PUBLISHED, audience, deptId, Instant.now(), pageable)
                .map(NoticeDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<NoticeDto.Response> searchAllNotices(
            NoticeStatus status, NoticeTargetAudience audience, Long deptId,
            String query, Pageable pageable) {
        return noticeRepository.searchAllNotices(status, audience, deptId, query, pageable)
                .map(NoticeDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public NoticeDto.Response getNoticeById(Long id, UserPrincipal currentUser) {
        Notice notice = getNoticeEntity(id);
        boolean manager = currentUser != null && List.of("SUPER_ADMIN", "ADMIN", "HOD", "FACULTY").contains(currentUser.getRole());
        boolean visible = notice.getStatus() == NoticeStatus.PUBLISHED &&
                (notice.getExpiresAt() == null || notice.getExpiresAt().isAfter(Instant.now())) &&
                (notice.getTargetAudience() == NoticeTargetAudience.ALL ||
                 (currentUser != null && notice.getTargetAudience().name().equals(currentUser.getRole())) ||
                 (currentUser != null && notice.getTargetAudience() == NoticeTargetAudience.DEPARTMENT &&
                  notice.getDepartment() != null && notice.getDepartment().getId().equals(currentUser.getDepartmentId())));
        if (!manager && !visible) throw new ResourceNotFoundException("Notice", "id", id);
        return NoticeDto.Response.fromEntity(notice);
    }

    @Transactional
    public NoticeDto.Response createNotice(NoticeDto.Request request, UserPrincipal currentUser) {
        User author = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        NoticeStatus status = request.getStatus() != null ? request.getStatus() : NoticeStatus.PUBLISHED;

        Notice notice = Notice.builder()
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .author(author)
                .department(department)
                .targetAudience(request.getTargetAudience() != null ? request.getTargetAudience() : NoticeTargetAudience.ALL)
                .targetYear(request.getTargetYear())
                .targetSection(request.getTargetSection())
                .priority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM)
                .pinned(Boolean.TRUE.equals(request.getPinned()))
                .publishedAt(status == NoticeStatus.PUBLISHED ? Instant.now() : null)
                .expiresAt(request.getExpiresAt())
                .status(status)
                .build();

        Notice saved = noticeRepository.save(notice);
        auditLogService.recordAction(currentUser.getEmail(), "CREATE_NOTICE", "NOTICE",
                saved.getId().toString(), null, "Published notice: " + saved.getTitle(), null);

        log.info("Created notice id={} title='{}' by {}", saved.getId(), saved.getTitle(), author.getEmail());
        return NoticeDto.Response.fromEntity(saved);
    }

    @Transactional
    public NoticeDto.Response updateNotice(Long id, NoticeDto.Request request, UserPrincipal currentUser) {
        Notice notice = getNoticeEntity(id);

        notice.setTitle(request.getTitle().trim());
        notice.setContent(request.getContent().trim());
        if (request.getTargetAudience() != null) {
            notice.setTargetAudience(request.getTargetAudience());
        }
        notice.setTargetYear(request.getTargetYear());
        notice.setTargetSection(request.getTargetSection());
        if (request.getPriority() != null) {
            notice.setPriority(request.getPriority());
        }
        if (request.getPinned() != null) notice.setPinned(request.getPinned());
        notice.setExpiresAt(request.getExpiresAt());
        if (request.getStatus() != null) {
            notice.setStatus(request.getStatus());
        }

        Notice updated = noticeRepository.save(notice);
        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_NOTICE", "NOTICE",
                id.toString(), null, "Updated notice: " + updated.getTitle(), null);

        return NoticeDto.Response.fromEntity(updated);
    }

    @Transactional
    public void deleteNotice(Long id, UserPrincipal currentUser) {
        Notice notice = getNoticeEntity(id);
        noticeRepository.delete(notice);

        auditLogService.recordAction(currentUser.getEmail(), "DELETE_NOTICE", "NOTICE",
                id.toString(), notice.getTitle(), "Notice deleted", null);
    }

    /**
     * Scheduled job to automatically archive notices that have passed expiration date
     */
    @Scheduled(cron = "0 0 * * * *") // Every hour
    @Transactional
    public void archiveExpiredNotices() {
        List<Notice> expired = noticeRepository.findAllByStatusAndExpiresAtBefore(
                NoticeStatus.PUBLISHED, Instant.now());

        for (Notice notice : expired) {
            notice.setStatus(NoticeStatus.ARCHIVED);
            noticeRepository.save(notice);
            log.info("Auto-archived expired notice id={} title='{}'", notice.getId(), notice.getTitle());
        }
    }

    private Notice getNoticeEntity(Long id) {
        return noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice", "id", id));
    }
}
