package com.campusos.complaint.service;

import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.repository.ComplaintRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class DuplicateComplaintDetectionService {

    private final ComplaintRepository complaintRepository;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DuplicateSuggestion {
        private Long complaintId;
        private String complaintNumber;
        private String title;
        private String location;
        private ComplaintStatus status;
        private double similarityScore;
        private String reason;
    }

    @Transactional(readOnly = true)
    public List<DuplicateSuggestion> findPotentialDuplicates(Long categoryId, String location, String title) {
        if (categoryId == null || location == null || location.isBlank()) {
            return List.of();
        }

        Instant sevenDaysAgo = Instant.now().minus(7, ChronoUnit.DAYS);
        List<ComplaintStatus> activeStatuses = List.of(
                ComplaintStatus.SUBMITTED,
                ComplaintStatus.ASSIGNED,
                ComplaintStatus.IN_PROGRESS,
                ComplaintStatus.REOPENED
        );

        List<Complaint> candidates = complaintRepository.findPotentialDuplicates(
                categoryId, location.trim(), sevenDaysAgo, activeStatuses);

        List<DuplicateSuggestion> results = new ArrayList<>();
        String normalizedTitle = title != null ? title.toLowerCase() : "";

        for (Complaint c : candidates) {
            double similarity = calculateSimilarity(normalizedTitle, c.getTitle().toLowerCase());
            if (similarity >= 0.3) { // 30% or more keyword overlap or same exact location
                results.add(DuplicateSuggestion.builder()
                        .complaintId(c.getId())
                        .complaintNumber(c.getComplaintNumber())
                        .title(c.getTitle())
                        .location(c.getLocation())
                        .status(c.getStatus())
                        .similarityScore(similarity)
                        .reason(String.format("Same category and location '%s' reported within the last 7 days", c.getLocation()))
                        .build());
            }
        }

        return results;
    }

    private double calculateSimilarity(String s1, String s2) {
        if (s1.isBlank() || s2.isBlank()) return 0.5; // matched on location + category
        Set<String> words1 = Set.of(s1.split("\\s+"));
        Set<String> words2 = Set.of(s2.split("\\s+"));

        long common = words1.stream().filter(words2::contains).count();
        int total = Math.max(words1.size(), words2.size());
        return total > 0 ? (double) common / total : 0.0;
    }
}
