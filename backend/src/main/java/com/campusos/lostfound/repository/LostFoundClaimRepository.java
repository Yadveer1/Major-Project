package com.campusos.lostfound.repository;

import com.campusos.lostfound.model.LostFoundClaim;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LostFoundClaimRepository extends JpaRepository<LostFoundClaim, Long> {
    List<LostFoundClaim> findAllByItemId(Long itemId);
    Page<LostFoundClaim> findAllByClaimantId(Long claimantId, Pageable pageable);
    boolean existsByItemIdAndClaimantId(Long itemId, Long claimantId);
}
