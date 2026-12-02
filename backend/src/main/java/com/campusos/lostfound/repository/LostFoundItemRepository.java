package com.campusos.lostfound.repository;

import com.campusos.lostfound.model.ItemType;
import com.campusos.lostfound.model.LostFoundItem;
import com.campusos.lostfound.model.LostFoundStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface LostFoundItemRepository extends JpaRepository<LostFoundItem, Long> {

    @Query("SELECT i FROM LostFoundItem i WHERE " +
            "(:type IS NULL OR i.itemType = :type) AND " +
            "(:status IS NULL OR i.status = :status) AND " +
            "(CAST(:category AS string) IS NULL OR LOWER(i.category) = LOWER(CAST(:category AS string))) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(i.location) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<LostFoundItem> searchItems(
            @Param("type") ItemType type,
            @Param("status") LostFoundStatus status,
            @Param("category") String category,
            @Param("query") String query,
            Pageable pageable);
}
