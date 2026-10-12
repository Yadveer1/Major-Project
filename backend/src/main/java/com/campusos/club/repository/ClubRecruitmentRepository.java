package com.campusos.club.repository;

import com.campusos.club.model.ClubRecruitment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClubRecruitmentRepository extends JpaRepository<ClubRecruitment, Long> {
    List<ClubRecruitment> findAllByClubId(Long clubId);
    List<ClubRecruitment> findAllByClubIdAndOpenTrue(Long clubId);
    List<ClubRecruitment> findAllByOpenTrue();
}
