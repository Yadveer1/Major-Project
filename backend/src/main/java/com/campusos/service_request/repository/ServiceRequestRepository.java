package com.campusos.service_request.repository;

import com.campusos.service_request.model.ServiceRequest;
import com.campusos.service_request.model.ServiceRequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

    Optional<ServiceRequest> findByRequestNumber(String requestNumber);

    @Query("SELECT r FROM ServiceRequest r WHERE " +
            "(:requesterId IS NULL OR r.requester.id = :requesterId) AND " +
            "(:deptId IS NULL OR r.assignedDepartment.id = :deptId) AND " +
            "(:staffId IS NULL OR r.assignedStaff.id = :staffId) AND " +
            "(:status IS NULL OR r.status = :status) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(r.requestNumber) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<ServiceRequest> searchServiceRequests(
            @Param("requesterId") Long requesterId,
            @Param("deptId") Long deptId,
            @Param("staffId") Long staffId,
            @Param("status") ServiceRequestStatus status,
            @Param("query") String query,
            Pageable pageable);
}
