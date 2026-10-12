package com.campusos.complaint.repository;

import com.campusos.complaint.model.ComplaintComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintCommentRepository extends JpaRepository<ComplaintComment, Long> {
    List<ComplaintComment> findAllByComplaintIdOrderByCreatedAtAsc(Long complaintId);
    List<ComplaintComment> findAllByComplaintIdAndIsInternalFalseOrderByCreatedAtAsc(Long complaintId);
}
