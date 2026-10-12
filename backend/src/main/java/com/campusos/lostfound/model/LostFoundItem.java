package com.campusos.lostfound.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "lost_found_items", indexes = {
        @Index(name = "idx_lf_type", columnList = "item_type"),
        @Index(name = "idx_lf_status", columnList = "status"),
        @Index(name = "idx_lf_reporter", columnList = "reported_by_id"),
        @Index(name = "idx_lf_category", columnList = "category")
})
public class LostFoundItem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false, length = 20)
    private ItemType itemType;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "category", nullable = false, length = 60)
    private String category; // e.g. Electronics, Bags, Keys, ID Cards, Books, Other

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "location", nullable = false, length = 150)
    private String location;

    @Column(name = "item_date", nullable = false)
    private LocalDate itemDate;

    @Column(name = "image_url", length = 255)
    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by_id", nullable = false)
    private User reportedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private LostFoundStatus status = LostFoundStatus.REPORTED;
}
