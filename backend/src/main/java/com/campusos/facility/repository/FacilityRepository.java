package com.campusos.facility.repository;

import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FacilityRepository extends JpaRepository<Facility, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM Facility f WHERE f.id = :id")
    Optional<Facility> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT f FROM Facility f WHERE " +
            "(:type IS NULL OR f.facilityType = :type) AND " +
            "(:status IS NULL OR f.status = :status) AND " +
            "(CAST(:building AS string) IS NULL OR LOWER(f.building) LIKE LOWER(CONCAT('%', CAST(:building AS string), '%'))) AND " +
            "(:minCapacity IS NULL OR f.capacity >= :minCapacity) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(f.name) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<Facility> searchFacilities(
            @Param("type") FacilityType type,
            @Param("status") FacilityStatus status,
            @Param("building") String building,
            @Param("minCapacity") Integer minCapacity,
            @Param("query") String query,
            Pageable pageable);
}
