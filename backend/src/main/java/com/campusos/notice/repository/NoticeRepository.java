package com.campusos.notice.repository;

import com.campusos.notice.model.Notice;
import com.campusos.notice.model.NoticeStatus;
import com.campusos.notice.model.NoticeTargetAudience;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    @Query("SELECT n FROM Notice n WHERE " +
            "n.status = :status AND " +
            "(n.expiresAt IS NULL OR n.expiresAt > :now) AND " +
            "(n.targetAudience = com.campusos.notice.model.NoticeTargetAudience.ALL OR " +
            "(:audience IS NOT NULL AND n.targetAudience = :audience) OR " +
            "(n.targetAudience = com.campusos.notice.model.NoticeTargetAudience.DEPARTMENT AND :deptId IS NOT NULL AND n.department.id = :deptId))")
    Page<Notice> findVisibleNotices(
            @Param("status") NoticeStatus status,
            @Param("audience") NoticeTargetAudience audience,
            @Param("deptId") Long deptId,
            @Param("now") Instant now,
            Pageable pageable);

    List<Notice> findAllByStatusAndExpiresAtBefore(NoticeStatus status, Instant now);

    @Query("SELECT n FROM Notice n WHERE " +
            "(:status IS NULL OR n.status = :status) AND " +
            "(:audience IS NULL OR n.targetAudience = :audience) AND " +
            "(:deptId IS NULL OR n.department.id = :deptId) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(n.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<Notice> searchAllNotices(
            @Param("status") NoticeStatus status,
            @Param("audience") NoticeTargetAudience audience,
            @Param("deptId") Long deptId,
            @Param("query") String query,
            Pageable pageable);
}
