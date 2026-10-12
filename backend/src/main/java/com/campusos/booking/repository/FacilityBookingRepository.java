package com.campusos.booking.repository;

import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.model.FacilityBooking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;

@Repository
public interface FacilityBookingRepository extends JpaRepository<FacilityBooking, Long> {

    @Query("SELECT b FROM FacilityBooking b WHERE " +
            "b.facility.id = :facilityId AND " +
            "b.bookingDate = :bookingDate AND " +
            "b.status IN :activeStatuses AND " +
            "b.startTime < :endTime AND " +
            "b.endTime > :startTime AND " +
            "(:excludeBookingId IS NULL OR b.id != :excludeBookingId)")
    List<FacilityBooking> findOverlappingBookings(
            @Param("facilityId") Long facilityId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("activeStatuses") Collection<BookingStatus> activeStatuses,
            @Param("excludeBookingId") Long excludeBookingId);

    @Query("SELECT b FROM FacilityBooking b WHERE " +
            "(:facilityId IS NULL OR b.facility.id = :facilityId) AND " +
            "(:requesterId IS NULL OR b.requester.id = :requesterId) AND " +
            "(:bookingDate IS NULL OR b.bookingDate = :bookingDate) AND " +
            "(:status IS NULL OR b.status = :status)")
    Page<FacilityBooking> searchBookings(
            @Param("facilityId") Long facilityId,
            @Param("requesterId") Long requesterId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("status") BookingStatus status,
            Pageable pageable);

    List<FacilityBooking> findAllByFacilityIdAndBookingDateAndStatusIn(
            Long facilityId, LocalDate bookingDate, Collection<BookingStatus> statuses);

    long countByStatus(BookingStatus status);
}
