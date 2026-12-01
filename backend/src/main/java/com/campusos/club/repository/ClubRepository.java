package com.campusos.club.repository;

import com.campusos.club.model.Club;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClubRepository extends JpaRepository<Club, Long> {
    Optional<Club> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
    List<Club> findAllByActiveTrue();

    @Query("SELECT c FROM Club c WHERE " +
            "(:deptId IS NULL OR c.department.id = :deptId) AND " +
            "(:active IS NULL OR c.active = :active) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(c.code) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<Club> searchClubs(
            @Param("deptId") Long deptId,
            @Param("active") Boolean active,
            @Param("query") String query,
            Pageable pageable);
}
