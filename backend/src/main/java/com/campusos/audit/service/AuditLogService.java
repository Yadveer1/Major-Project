package com.campusos.audit.service;

import com.campusos.audit.model.AuditLog;
import com.campusos.audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAction(String actor, String action, String entityType, String entityId,
                             String oldValue, String newValue, String ipAddress) {
        try {
            AuditLog logEntry = AuditLog.builder()
                    .actor(actor != null ? actor : "SYSTEM")
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .oldValue(oldValue)
                    .newValue(newValue)
                    .ipAddress(ipAddress)
                    .createdAt(Instant.now())
                    .build();

            auditLogRepository.save(logEntry);
            log.debug("Audit logged: {} did {} on {}:{}", actor, action, entityType, entityId);
        } catch (Exception ex) {
            log.error("Failed to write audit log: {}", ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogs(String action, String entityType, String actor, Pageable pageable) {
        return auditLogRepository.searchAuditLogs(action, entityType, actor, pageable);
    }
}
