package com.campusos.notice.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.common.enums.Priority;
import com.campusos.department.model.Department;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "notices", indexes = {
        @Index(name = "idx_nt_status", columnList = "status"),
        @Index(name = "idx_nt_audience", columnList = "target_audience"),
        @Index(name = "idx_nt_dept", columnList = "department_id"),
        @Index(name = "idx_nt_published_at", columnList = "published_at")
})
public class Notice extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_audience", nullable = false, length = 30)
    @Builder.Default
    private NoticeTargetAudience targetAudience = NoticeTargetAudience.ALL;

    @Column(name = "target_year")
    private Integer targetYear;

    @Column(name = "target_section", length = 10)
    private String targetSection;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 20)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Column(name = "pinned")
    @Builder.Default
    private Boolean pinned = false;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private NoticeStatus status = NoticeStatus.PUBLISHED;
}
