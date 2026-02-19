package com.smartemr.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "lab_tests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LabTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;

    @Column(nullable = false, length = 100)
    private String testName;

    @Column(nullable = false, length = 50)
    private String testType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    @Column(length = 500)
    private String result;

    @Column(length = 1000)
    private String resultNotes;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime orderedAt;

    private LocalDateTime completedAt;

    public enum Status {
        ORDERED, SAMPLE_COLLECTED, IN_PROGRESS, COMPLETED
    }
}
