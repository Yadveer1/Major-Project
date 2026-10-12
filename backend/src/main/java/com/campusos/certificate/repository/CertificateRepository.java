package com.campusos.certificate.repository;

import com.campusos.certificate.model.Certificate;
import com.campusos.certificate.model.CertificateType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {

    Optional<Certificate> findByCertificateNumber(String certificateNumber);

    Page<Certificate> findAllByStudentId(Long studentId, Pageable pageable);

    Page<Certificate> findAllByEventId(Long eventId, Pageable pageable);

    boolean existsByStudentIdAndEventIdAndCertificateType(Long studentId, Long eventId, CertificateType certificateType);

    long count();
}
