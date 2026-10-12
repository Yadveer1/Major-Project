package com.campusos.club.repository;

import com.campusos.club.model.ClubApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClubApplicationRepository extends JpaRepository<ClubApplication, Long> {
    List<ClubApplication> findAllByRecruitmentId(Long recruitmentId);
    List<ClubApplication> findAllByApplicantId(Long applicantId);
    Optional<ClubApplication> findByRecruitmentIdAndApplicantId(Long recruitmentId, Long applicantId);
    boolean existsByRecruitmentIdAndApplicantId(Long recruitmentId, Long applicantId);
}
