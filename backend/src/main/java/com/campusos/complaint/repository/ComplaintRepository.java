package com.campusos.complaint.repository;

import com.campusos.common.enums.Priority;
import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.sla.model.SlaStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Optional<Complaint> findByComplaintNumber(String complaintNumber);

    @Query("SELECT c FROM Complaint c WHERE " +
            "(:reporterId IS NULL OR c.reporter.id = :reporterId) AND " +
            "(:categoryId IS NULL OR c.category.id = :categoryId) AND " +
            "(:deptId IS NULL OR c.assignedDepartment.id = :deptId) AND " +
            "(:staffId IS NULL OR c.assignedStaff.id = :staffId) AND " +
            "(:priority IS NULL OR c.priority = :priority) AND " +
            "(:status IS NULL OR c.status = :status) AND " +
            "(:slaStatus IS NULL OR c.slaStatus = :slaStatus) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(c.complaintNumber) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<Complaint> searchComplaints(
            @Param("reporterId") Long reporterId,
            @Param("categoryId") Long categoryId,
            @Param("deptId") Long deptId,
            @Param("staffId") Long staffId,
            @Param("priority") Priority priority,
            @Param("status") ComplaintStatus status,
            @Param("slaStatus") SlaStatus slaStatus,
            @Param("query") String query,
            Pageable pageable);

    List<Complaint> findAllByStatusInAndDueAtBeforeAndSlaStatusNot(
            Collection<ComplaintStatus> statuses, Instant now, SlaStatus excludedStatus);

    @Query("SELECT c FROM Complaint c WHERE " +
            "c.status IN :activeStatuses AND " +
            "c.category.id = :categoryId AND " +
            "LOWER(c.location) LIKE LOWER(CONCAT('%', :location, '%')) AND " +
            "c.createdAt >= :since")
    List<Complaint> findPotentialDuplicates(
            @Param("categoryId") Long categoryId,
            @Param("location") String location,
            @Param("since") Instant since,
            @Param("activeStatuses") Collection<ComplaintStatus> activeStatuses);

    long countByStatus(ComplaintStatus status);
    long countByStatusIn(Collection<ComplaintStatus> statuses);
    long countBySlaStatus(SlaStatus slaStatus);
}
