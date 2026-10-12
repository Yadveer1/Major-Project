package com.campusos.complaint;

import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.repository.ComplaintRepository;
import com.campusos.complaint.service.DuplicateComplaintDetectionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Unit Tests - DuplicateComplaintDetectionService")
class DuplicateComplaintDetectionServiceTest {

    @Mock
    private ComplaintRepository complaintRepository;

    @InjectMocks
    private DuplicateComplaintDetectionService duplicateService;

    @Test
    @DisplayName("Should detect duplicate when category, location, and title overlap")
    void testDetectDuplicateComplaint() {
        Complaint existing = Complaint.builder()
                .id(101L)
                .complaintNumber("CMP-2026-000101")
                .title("WiFi not working in Room 102")
                .location("Hostel Block B")
                .status(ComplaintStatus.SUBMITTED)
                .build();
        existing.setCreatedAt(Instant.now().minusSeconds(3600));

        when(complaintRepository.findPotentialDuplicates(eq(1L), eq("Hostel Block B"), any(Instant.class), anyList()))
                .thenReturn(List.of(existing));

        List<DuplicateComplaintDetectionService.DuplicateSuggestion> duplicates =
                duplicateService.findPotentialDuplicates(1L, "Hostel Block B", "WiFi not working in hostel Room 102");

        assertNotNull(duplicates);
        assertEquals(1, duplicates.size());
        assertEquals(101L, duplicates.get(0).getComplaintId());
        assertEquals("CMP-2026-000101", duplicates.get(0).getComplaintNumber());
        assertTrue(duplicates.get(0).getSimilarityScore() >= 0.3);
    }

    @Test
    @DisplayName("Should return empty list if category or location is missing")
    void testReturnEmptyWhenInputMissing() {
        List<DuplicateComplaintDetectionService.DuplicateSuggestion> result1 =
                duplicateService.findPotentialDuplicates(null, "Hostel Block B", "Title");
        assertTrue(result1.isEmpty());

        List<DuplicateComplaintDetectionService.DuplicateSuggestion> result2 =
                duplicateService.findPotentialDuplicates(1L, "  ", "Title");
        assertTrue(result2.isEmpty());
    }
}
