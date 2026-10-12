package com.campusos.complaint.repository;

import com.campusos.complaint.model.ComplaintTimeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintTimelineRepository extends JpaRepository<ComplaintTimeline, Long> {
    List<ComplaintTimeline> findAllByComplaintIdOrderByCreatedAtAsc(Long complaintId);
}
