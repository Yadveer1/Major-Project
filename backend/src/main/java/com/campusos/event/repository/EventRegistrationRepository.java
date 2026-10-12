package com.campusos.event.repository;

import com.campusos.event.model.EventRegistration;
import com.campusos.event.model.RegistrationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    Optional<EventRegistration> findByEventIdAndStudentId(Long eventId, Long studentId);
    boolean existsByEventIdAndStudentIdAndStatus(Long eventId, Long studentId, RegistrationStatus status);
    Page<EventRegistration> findAllByEventId(Long eventId, Pageable pageable);
    Page<EventRegistration> findAllByStudentId(Long studentId, Pageable pageable);
    long countByEventIdAndStatus(Long eventId, RegistrationStatus status);
}
