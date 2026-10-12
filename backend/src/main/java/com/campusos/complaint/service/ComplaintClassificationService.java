package com.campusos.complaint.service;

import com.campusos.common.enums.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class ComplaintClassificationService {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClassificationResult {
        private String suggestedCategoryCode;
        private String suggestedDepartmentCode;
        private Priority suggestedPriority;
        private double confidence;
        private String reason;
    }

    public ClassificationResult classify(String title, String description, String location) {
        String text = (title + " " + description + " " + (location != null ? location : "")).toLowerCase(Locale.ROOT);

        // Security
        if (containsAny(text, "fire", "spark", "electric shock", "smoke", "gas leak")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("ELECTRICAL")
                    .suggestedDepartmentCode("MAINTENANCE")
                    .suggestedPriority(Priority.CRITICAL)
                    .confidence(0.95)
                    .reason("Urgent safety threat detected (spark/fire/shock risk)")
                    .build();
        }

        if (containsAny(text, "theft", "stolen", "intruder", "fight", "trespass", "harassment", "guard", "security")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("SECURITY")
                    .suggestedDepartmentCode("SECURITY")
                    .suggestedPriority(Priority.CRITICAL)
                    .confidence(0.90)
                    .reason("Security incident keywords detected")
                    .build();
        }

        // IT & Network
        if (containsAny(text, "wifi", "wi-fi", "internet", "network", "ethernet", "router", "lan", "portal", "server", "ip address")) {
            Priority priority = containsAny(text, "exam", "lab", "entire block", "department") ? Priority.HIGH : Priority.MEDIUM;
            return ClassificationResult.builder()
                    .suggestedCategoryCode("IT_NETWORK")
                    .suggestedDepartmentCode("IT_SUPPORT")
                    .suggestedPriority(priority)
                    .confidence(0.88)
                    .reason("IT connectivity / network terminology matched")
                    .build();
        }

        // Water & Plumbing
        if (containsAny(text, "water", "leak", "pipe", "tap", "drinking", "cooler", "overflow", "flush", "plumbing")) {
            Priority priority = containsAny(text, "flood", "overflow", "drinking water") ? Priority.HIGH : Priority.MEDIUM;
            return ClassificationResult.builder()
                    .suggestedCategoryCode("WATER")
                    .suggestedDepartmentCode("MAINTENANCE")
                    .suggestedPriority(priority)
                    .confidence(0.85)
                    .reason("Water or plumbing keywords matched")
                    .build();
        }

        // Electrical
        if (containsAny(text, "light", "bulb", "tube", "fan", "ac", "air conditioner", "switch", "socket", "power", "mcb")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("ELECTRICAL")
                    .suggestedDepartmentCode("MAINTENANCE")
                    .suggestedPriority(Priority.MEDIUM)
                    .confidence(0.85)
                    .reason("Electrical fixture issues identified")
                    .build();
        }

        // Cleanliness
        if (containsAny(text, "clean", "dust", "garbage", "trash", "washroom", "toilet", "smell", "dirt", "sweeping", "hygiene")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("CLEANLINESS")
                    .suggestedDepartmentCode("MAINTENANCE")
                    .suggestedPriority(Priority.MEDIUM)
                    .confidence(0.82)
                    .reason("Campus sanitation keywords identified")
                    .build();
        }

        // Classroom & Infrastructure
        if (containsAny(text, "bench", "desk", "chair", "podium", "blackboard", "whiteboard", "door", "window", "curtain", "furniture")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("INFRASTRUCTURE")
                    .suggestedDepartmentCode("MAINTENANCE")
                    .suggestedPriority(Priority.LOW)
                    .confidence(0.80)
                    .reason("Classroom or furniture infrastructure issue identified")
                    .build();
        }

        // Lab & Equipment
        if (containsAny(text, "projector", "computer", "pc", "monitor", "keyboard", "mouse", "multimeter", "oscilloscope", "lab")) {
            return ClassificationResult.builder()
                    .suggestedCategoryCode("EQUIPMENT")
                    .suggestedDepartmentCode("IT_SUPPORT")
                    .suggestedPriority(Priority.MEDIUM)
                    .confidence(0.80)
                    .reason("Laboratory / classroom equipment keywords identified")
                    .build();
        }

        // Default Fallback
        return ClassificationResult.builder()
                .suggestedCategoryCode("OTHER")
                .suggestedDepartmentCode("ADMIN")
                .suggestedPriority(Priority.LOW)
                .confidence(0.50)
                .reason("General issue with no specialized keyword match")
                .build();
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) {
                return true;
            }
        }
        return false;
    }
}
