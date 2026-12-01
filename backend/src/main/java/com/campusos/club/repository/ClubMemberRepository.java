package com.campusos.club.repository;

import com.campusos.club.model.ClubMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClubMemberRepository extends JpaRepository<ClubMember, Long> {
    List<ClubMember> findAllByClubIdAndActiveTrue(Long clubId);
    List<ClubMember> findAllByUserIdAndActiveTrue(Long userId);
    Optional<ClubMember> findByClubIdAndUserId(Long clubId, Long userId);
    boolean existsByClubIdAndUserId(Long clubId, Long userId);
    long countByClubIdAndActiveTrue(Long clubId);
}
