package com.campusos.sla.repository;

import com.campusos.sla.model.Escalation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EscalationRepository extends JpaRepository<Escalation, Long> {
    List<Escalation> findAllByComplaintIdOrderByLevelAsc(Long complaintId);
    boolean existsByComplaintIdAndLevel(Long complaintId, Integer level);
    Optional<Escalation> findTopByComplaintIdOrderByLevelDesc(Long complaintId);
}
