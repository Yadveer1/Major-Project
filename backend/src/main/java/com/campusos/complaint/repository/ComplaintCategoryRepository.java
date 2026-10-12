package com.campusos.complaint.repository;

import com.campusos.complaint.model.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintCategoryRepository extends JpaRepository<ComplaintCategory, Long> {
    Optional<ComplaintCategory> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
    List<ComplaintCategory> findAllByActiveTrue();
}
