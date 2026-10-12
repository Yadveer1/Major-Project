package com.campusos.attachment.repository;

import com.campusos.attachment.model.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findAllByReferenceTypeAndReferenceId(String referenceType, String referenceId);
}
