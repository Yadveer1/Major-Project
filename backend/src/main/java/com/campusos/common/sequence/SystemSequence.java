package com.campusos.common.sequence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "system_sequences")
public class SystemSequence {

    @Id
    @Column(name = "sequence_key", length = 50, nullable = false)
    private String sequenceKey;

    @Column(name = "current_val", nullable = false)
    private Long currentVal;
}
