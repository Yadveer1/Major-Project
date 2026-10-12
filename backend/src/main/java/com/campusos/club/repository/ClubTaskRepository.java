package com.campusos.club.repository;

import com.campusos.club.model.ClubTask;
import com.campusos.club.model.ClubTaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClubTaskRepository extends JpaRepository<ClubTask, Long> {
    List<ClubTask> findAllByClubId(Long clubId);
    List<ClubTask> findAllByClubIdAndStatus(Long clubId, ClubTaskStatus status);
    List<ClubTask> findAllByAssignedToId(Long assignedToId);

    @Query("SELECT t FROM ClubTask t WHERE " +
            "t.club.id = :clubId AND " +
            "(:status IS NULL OR t.status = :status) AND " +
            "(:assignedToId IS NULL OR t.assignedTo.id = :assignedToId)")
    Page<ClubTask> searchClubTasks(
            @Param("clubId") Long clubId,
            @Param("status") ClubTaskStatus status,
            @Param("assignedToId") Long assignedToId,
            Pageable pageable);
}
