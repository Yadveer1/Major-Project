package com.campusos.notification.service;

import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.notification.dto.NotificationDto;
import com.campusos.notification.model.Notification;
import com.campusos.notification.model.NotificationType;
import com.campusos.notification.repository.NotificationRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public Notification sendNotification(User recipient, NotificationType type, String title,
                                         String message, String referenceType, String referenceId) {
        Notification notification = Notification.builder()
                .recipient(recipient)
                .type(type)
                .title(title)
                .message(message)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .isRead(false)
                .createdAt(Instant.now())
                .build();

        Notification saved = notificationRepository.save(notification);

        NotificationDto.Response payload = NotificationDto.Response.fromEntity(saved);
        String recipientEmail = recipient.getEmail();
        Long recipientId = recipient.getId();
        Runnable dispatch = () -> {
            try {
                messagingTemplate.convertAndSendToUser(recipientEmail, "/queue/notifications", payload);
                log.debug("Dispatched WebSocket notification to user id={}", recipientId);
            } catch (Exception ex) {
                log.warn("WebSocket push failed for user id={}: {}. Persisted notification remains available in DB.", recipientId, ex.getMessage());
            }
        };
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { dispatch.run(); }
            });
        } else {
            dispatch.run();
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto.Response> getUserNotifications(UserPrincipal currentUser, Pageable pageable) {
        return notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(currentUser.getId(), pageable)
                .map(NotificationDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public NotificationDto.CountResponse getUnreadCount(UserPrincipal currentUser) {
        long count = notificationRepository.countByRecipientIdAndIsReadFalse(currentUser.getId());
        return new NotificationDto.CountResponse(count);
    }

    @Transactional
    public NotificationDto.Response markAsRead(Long id, UserPrincipal currentUser) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", id));

        if (!notification.getRecipient().getId().equals(currentUser.getId())) {
            throw new ResourceNotFoundException("Notification", "id", id);
        }

        notification.setRead(true);
        notification.setReadAt(Instant.now());
        Notification updated = notificationRepository.save(notification);

        return NotificationDto.Response.fromEntity(updated);
    }

    @Transactional
    public void markAllAsRead(UserPrincipal currentUser) {
        notificationRepository.markAllAsRead(currentUser.getId(), Instant.now());
    }
}
