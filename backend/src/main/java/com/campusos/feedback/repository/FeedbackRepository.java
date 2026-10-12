package com.campusos.feedback.repository;

import com.campusos.feedback.model.Feedback;
import com.campusos.feedback.model.FeedbackReferenceType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findAllByReferenceTypeAndReferenceId(FeedbackReferenceType referenceType, String referenceId);

    Page<Feedback> findAllByReferenceTypeAndReferenceId(FeedbackReferenceType referenceType, String referenceId, Pageable pageable);

    boolean existsByReferenceTypeAndReferenceIdAndSubmittedById(
            FeedbackReferenceType referenceType, String referenceId, Long submittedById);

    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.referenceType = :refType AND f.referenceId = :refId")
    Double getAverageRating(@Param("refType") FeedbackReferenceType refType, @Param("refId") String refId);
}
