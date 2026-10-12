package com.campusos.lostfound.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.lostfound.dto.LostFoundDto;
import com.campusos.lostfound.model.ClaimStatus;
import com.campusos.lostfound.model.ItemType;
import com.campusos.lostfound.model.LostFoundClaim;
import com.campusos.lostfound.model.LostFoundItem;
import com.campusos.lostfound.model.LostFoundStatus;
import com.campusos.lostfound.repository.LostFoundClaimRepository;
import com.campusos.lostfound.repository.LostFoundItemRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LostFoundService {

    private final LostFoundItemRepository itemRepository;
    private final LostFoundClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<LostFoundDto.ItemResponse> searchItems(
            ItemType type, LostFoundStatus status, String category, String query, Pageable pageable) {
        return itemRepository.searchItems(type, status, category, query, pageable)
                .map(LostFoundDto.ItemResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public LostFoundDto.ItemResponse getItemById(Long id) {
        LostFoundItem item = getItemEntity(id);
        return LostFoundDto.ItemResponse.fromEntity(item);
    }

    @Transactional
    public LostFoundDto.ItemResponse reportItem(LostFoundDto.ItemCreateRequest request, UserPrincipal currentUser) {
        User reporter = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        LostFoundItem item = LostFoundItem.builder()
                .itemType(request.getItemType())
                .title(request.getTitle().trim())
                .category(request.getCategory().trim())
                .description(request.getDescription().trim())
                .location(request.getLocation().trim())
                .itemDate(request.getItemDate())
                .imageUrl(request.getImageUrl())
                .reportedBy(reporter)
                .status(LostFoundStatus.REPORTED)
                .build();

        LostFoundItem saved = itemRepository.save(item);
        auditLogService.recordAction(currentUser.getEmail(), "REPORT_LOST_FOUND_ITEM", "LOST_FOUND",
                saved.getId().toString(), null, "Reported " + saved.getItemType() + " item: " + saved.getTitle(), null);

        log.info("Reported {} item id={} by {}", saved.getItemType(), saved.getId(), reporter.getEmail());
        return LostFoundDto.ItemResponse.fromEntity(saved);
    }

    @Transactional
    public LostFoundDto.ItemResponse updateItemStatus(Long id, LostFoundStatus newStatus, UserPrincipal currentUser) {
        LostFoundItem item = getItemEntity(id);
        item.setStatus(newStatus);
        LostFoundItem updated = itemRepository.save(item);

        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_LOST_FOUND_STATUS", "LOST_FOUND",
                id.toString(), null, "Status updated to " + newStatus, null);

        return LostFoundDto.ItemResponse.fromEntity(updated);
    }

    @Transactional
    public LostFoundDto.ClaimResponse submitClaim(Long itemId, LostFoundDto.ClaimCreateRequest request, UserPrincipal currentUser) {
        LostFoundItem item = getItemEntity(itemId);

        if (item.getItemType() != ItemType.FOUND) {
            throw new BadRequestException("Claims can only be filed against FOUND items");
        }

        if (item.getReportedBy().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You cannot file a claim against an item you reported yourself");
        }

        if (claimRepository.existsByItemIdAndClaimantId(itemId, currentUser.getId())) {
            throw new DuplicateResourceException("You have already filed a claim for this item");
        }

        User claimant = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        LostFoundClaim claim = LostFoundClaim.builder()
                .item(item)
                .claimant(claimant)
                .proofDescription(request.getProofDescription().trim())
                .contactPhone(request.getContactPhone())
                .status(ClaimStatus.SUBMITTED)
                .build();

        LostFoundClaim saved = claimRepository.save(claim);

        // Update item status to UNDER_REVIEW
        if (item.getStatus() == LostFoundStatus.REPORTED) {
            item.setStatus(LostFoundStatus.UNDER_REVIEW);
            itemRepository.save(item);
        }

        auditLogService.recordAction(currentUser.getEmail(), "SUBMIT_LOST_FOUND_CLAIM", "LOST_FOUND_CLAIM",
                saved.getId().toString(), null, "Claimed item " + item.getTitle(), null);

        return LostFoundDto.ClaimResponse.fromEntity(saved);
    }

    @Transactional
    public LostFoundDto.ClaimResponse decideClaim(Long claimId, LostFoundDto.ClaimDecisionRequest request, UserPrincipal currentUser) {
        LostFoundClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("LostFoundClaim", "id", claimId));

        User reviewer = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        claim.setStatus(Boolean.TRUE.equals(request.getApproved()) ? ClaimStatus.APPROVED : ClaimStatus.REJECTED);
        claim.setReviewedBy(reviewer);
        claim.setReviewedAt(Instant.now());
        claim.setReviewRemarks(request.getReviewRemarks());

        LostFoundClaim updated = claimRepository.save(claim);

        if (Boolean.TRUE.equals(request.getApproved())) {
            LostFoundItem item = claim.getItem();
            item.setStatus(LostFoundStatus.RETURNED);
            itemRepository.save(item);
        }

        auditLogService.recordAction(currentUser.getEmail(), "DECIDE_LOST_FOUND_CLAIM", "LOST_FOUND_CLAIM",
                claimId.toString(), null, "Claim decided: " + claim.getStatus(), null);

        return LostFoundDto.ClaimResponse.fromEntity(updated);
    }

    @Transactional(readOnly = true)
    public List<LostFoundDto.ClaimResponse> getItemClaims(Long itemId) {
        return claimRepository.findAllByItemId(itemId).stream()
                .map(LostFoundDto.ClaimResponse::fromEntity)
                .toList();
    }

    private LostFoundItem getItemEntity(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LostFoundItem", "id", id));
    }
}
