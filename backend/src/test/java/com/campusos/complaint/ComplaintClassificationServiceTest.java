package com.campusos.complaint;

import com.campusos.common.enums.Priority;
import com.campusos.complaint.service.ComplaintClassificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Unit Tests - ComplaintClassificationService")
class ComplaintClassificationServiceTest {

    private ComplaintClassificationService classificationService;

    @BeforeEach
    void setUp() {
        classificationService = new ComplaintClassificationService();
    }

    @Test
    @DisplayName("Should classify electrical spark as CRITICAL priority")
    void testClassifyUrgentElectricalThreat() {
        ComplaintClassificationService.ClassificationResult result = classificationService.classify(
                "Spark in switch board",
                "There is an electric shock risk and spark coming from the switch in Room 204",
                "Hostel Block A"
        );

        assertNotNull(result);
        assertEquals("ELECTRICAL", result.getSuggestedCategoryCode());
        assertEquals("MAINTENANCE", result.getSuggestedDepartmentCode());
        assertEquals(Priority.CRITICAL, result.getSuggestedPriority());
        assertTrue(result.getConfidence() >= 0.90);
    }

    @Test
    @DisplayName("Should classify hostel wifi issues under IT_NETWORK")
    void testClassifyNetworkIssue() {
        ComplaintClassificationService.ClassificationResult result = classificationService.classify(
                "WiFi disconnecting repeatedly",
                "Internet drops every 5 minutes in common room router",
                "Hostel B"
        );

        assertNotNull(result);
        assertEquals("IT_NETWORK", result.getSuggestedCategoryCode());
        assertEquals("IT_SUPPORT", result.getSuggestedDepartmentCode());
        assertEquals(Priority.MEDIUM, result.getSuggestedPriority());
        assertTrue(result.getConfidence() >= 0.85);
    }

    @Test
    @DisplayName("Should elevate IT issue priority to HIGH if occurring in exam lab")
    void testClassifyHighPriorityLabNetworkIssue() {
        ComplaintClassificationService.ClassificationResult result = classificationService.classify(
                "LAN down in exam lab",
                "Computers cannot reach exam portal server in computer lab 3",
                "CSE Block Lab 3"
        );

        assertNotNull(result);
        assertEquals("IT_NETWORK", result.getSuggestedCategoryCode());
        assertEquals(Priority.HIGH, result.getSuggestedPriority());
    }

    @Test
    @DisplayName("Should classify water leakage under WATER")
    void testClassifyPlumbingIssue() {
        ComplaintClassificationService.ClassificationResult result = classificationService.classify(
                "Tap leakage in washroom",
                "Continuous water overflow from broken pipe in 2nd floor restroom",
                "Academic Block 1"
        );

        assertNotNull(result);
        assertEquals("WATER", result.getSuggestedCategoryCode());
        assertEquals("MAINTENANCE", result.getSuggestedDepartmentCode());
    }

    @Test
    @DisplayName("Should classify general/uncategorized text with fallback")
    void testClassifyGeneralIssue() {
        ComplaintClassificationService.ClassificationResult result = classificationService.classify(
                "Random query",
                "Just general observation without explicit domain keywords",
                "Campus ground"
        );

        assertNotNull(result);
        assertEquals("OTHER", result.getSuggestedCategoryCode());
        assertEquals("ADMIN", result.getSuggestedDepartmentCode());
        assertEquals(Priority.LOW, result.getSuggestedPriority());
    }
}
