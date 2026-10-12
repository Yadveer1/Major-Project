package com.campusos.service_request.repository;

import com.campusos.service_request.model.ServiceTimeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceTimelineRepository extends JpaRepository<ServiceTimeline, Long> {
    List<ServiceTimeline> findAllByServiceRequestIdOrderByCreatedAtAsc(Long serviceRequestId);
}
