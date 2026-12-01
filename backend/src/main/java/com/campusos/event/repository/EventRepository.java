package com.campusos.event.repository;

import com.campusos.event.model.Event;
import com.campusos.event.model.EventStatus;
import com.campusos.event.model.EventType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Event e WHERE e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") Long id);

    Optional<Event> findByEventNumber(String eventNumber);

    @Query("SELECT e FROM Event e WHERE " +
            "(:status IS NULL OR e.status = :status) AND " +
            "(:eventType IS NULL OR e.eventType = :eventType) AND " +
            "(:clubId IS NULL OR e.club.id = :clubId) AND " +
            "(:deptId IS NULL OR e.department.id = :deptId) AND " +
            "(:eventDate IS NULL OR e.eventDate = :eventDate) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(e.eventNumber) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<Event> searchEvents(
            @Param("status") EventStatus status,
            @Param("eventType") EventType eventType,
            @Param("clubId") Long clubId,
            @Param("deptId") Long deptId,
            @Param("eventDate") LocalDate eventDate,
            @Param("query") String query,
            Pageable pageable);

    long countByStatus(EventStatus status);
}
