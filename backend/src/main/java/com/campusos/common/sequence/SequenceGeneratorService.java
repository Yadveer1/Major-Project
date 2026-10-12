package com.campusos.common.sequence;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;

@Service
@RequiredArgsConstructor
public class SequenceGeneratorService {

    private final SystemSequenceRepository sequenceRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public String nextSequence(String prefix) {
        int currentYear = Year.now().getValue();
        String key = prefix + "_" + currentYear;

        SystemSequence sequence = sequenceRepository.findByKeyForUpdate(key)
                .orElseGet(() -> new SystemSequence(key, 0L));

        long nextVal = sequence.getCurrentVal() + 1;
        sequence.setCurrentVal(nextVal);
        sequenceRepository.saveAndFlush(sequence);

        return String.format("%s-%d-%06d", prefix, currentYear, nextVal);
    }

    public String nextComplaintNumber() {
        return nextSequence("CMP");
    }

    public String nextRequestNumber() {
        return nextSequence("REQ");
    }

    public String nextEventNumber() {
        return nextSequence("EVT");
    }

    public String nextCertificateNumber() {
        return nextSequence("CERT");
    }
}
