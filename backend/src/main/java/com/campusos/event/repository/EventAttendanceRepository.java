package com.campusos.event.repository;

import com.campusos.event.model.AttendanceStatus;
import com.campusos.event.model.EventAttendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EventAttendanceRepository extends JpaRepository<EventAttendance, Long> {
    Optional<EventAttendance> findByEventIdAndStudentId(Long eventId, Long studentId);
    boolean existsByEventIdAndStudentId(Long eventId, Long studentId);
    Page<EventAttendance> findAllByEventId(Long eventId, Pageable pageable);
    long countByEventIdAndStatus(Long eventId, AttendanceStatus status);
}
