package com.campusos.feedback.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.feedback.dto.FeedbackDto;
import com.campusos.feedback.model.FeedbackReferenceType;
import com.campusos.feedback.service.FeedbackService;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/feedback")
@RequiredArgsConstructor
@Tag(name = "Feedback", description = "Service quality feedback, ratings, and reviews for complaints, requests, and events")
public class FeedbackController {

    private final FeedbackService feedbackService;

    @PostMapping
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Submit feedback", description = "Submit 1-5 star rating and comment on a completed service, complaint, or event")
    public ResponseEntity<ApiResponse<FeedbackDto.Response>> submitFeedback(
            @Valid @RequestBody FeedbackDto.Request request,
            @CurrentUser UserPrincipal currentUser) {
        FeedbackDto.Response response = feedbackService.submitFeedback(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Feedback submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/{referenceType}/{referenceId}")
    @Operation(summary = "Get feedback summary", description = "Returns average rating and list of reviews for a given reference item")
    public ResponseEntity<ApiResponse<FeedbackDto.SummaryResponse>> getFeedbackSummary(
            @PathVariable FeedbackReferenceType referenceType,
            @PathVariable String referenceId) {
        FeedbackDto.SummaryResponse response = feedbackService.getFeedbackSummary(referenceType, referenceId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
