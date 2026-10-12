package com.campusos.sla.repository;

import com.campusos.common.enums.Priority;
import com.campusos.sla.model.EscalationRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EscalationRuleRepository extends JpaRepository<EscalationRule, Long> {
    List<EscalationRule> findAllByPriorityOrderByLevelAsc(Priority priority);
    Optional<EscalationRule> findByPriorityAndLevel(Priority priority, Integer level);
}
