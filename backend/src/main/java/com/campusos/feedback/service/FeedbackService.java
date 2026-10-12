package com.campusos.feedback.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.feedback.dto.FeedbackDto;
import com.campusos.feedback.model.Feedback;
import com.campusos.feedback.model.FeedbackReferenceType;
import com.campusos.feedback.repository.FeedbackRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public FeedbackDto.Response submitFeedback(FeedbackDto.Request request, UserPrincipal currentUser) {
        if (feedbackRepository.existsByReferenceTypeAndReferenceIdAndSubmittedById(
                request.getReferenceType(), request.getReferenceId(), currentUser.getId())) {
            throw new DuplicateResourceException("You have already submitted feedback for this " + request.getReferenceType());
        }

        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        Feedback feedback = Feedback.builder()
                .rating(request.getRating())
                .comment(request.getComment() != null ? request.getComment().trim() : null)
                .submittedBy(user)
                .referenceType(request.getReferenceType())
                .referenceId(request.getReferenceId().trim())
                .build();

        Feedback saved = feedbackRepository.save(feedback);
        auditLogService.recordAction(currentUser.getEmail(), "SUBMIT_FEEDBACK", "FEEDBACK",
                saved.getId().toString(), null, "Rating " + saved.getRating() + " on " + saved.getReferenceType(), null);

        return FeedbackDto.Response.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public FeedbackDto.SummaryResponse getFeedbackSummary(FeedbackReferenceType referenceType, String referenceId) {
        List<Feedback> feedbacks = feedbackRepository.findAllByReferenceTypeAndReferenceId(referenceType, referenceId);
        Double avgRating = feedbackRepository.getAverageRating(referenceType, referenceId);

        List<FeedbackDto.Response> responses = feedbacks.stream()
                .map(FeedbackDto.Response::fromEntity)
                .toList();

        return FeedbackDto.SummaryResponse.builder()
                .referenceType(referenceType)
                .referenceId(referenceId)
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0)
                .totalReviews(feedbacks.size())
                .reviews(responses)
                .build();
    }
}
