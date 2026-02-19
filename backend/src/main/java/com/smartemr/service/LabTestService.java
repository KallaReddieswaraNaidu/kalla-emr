package com.smartemr.service;

import com.smartemr.dto.LabTestDTO;
import com.smartemr.model.LabTest;
import com.smartemr.model.Patient;
import com.smartemr.model.User;
import com.smartemr.repository.LabTestRepository;
import com.smartemr.repository.PatientRepository;
import com.smartemr.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LabTestService {

    private final LabTestRepository labTestRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    public LabTestDTO orderLabTest(LabTestDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + dto.getPatientId()));

        User doctor = userRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found with id: " + dto.getDoctorId()));

        LabTest labTest = LabTest.builder()
                .patient(patient)
                .doctor(doctor)
                .testName(dto.getTestName())
                .testType(dto.getTestType())
                .status(LabTest.Status.ORDERED)
                .build();

        LabTest saved = labTestRepository.save(labTest);
        log.info("Lab test '{}' ordered for patient '{}' by Dr. '{}'",
                saved.getTestName(),
                patient.getFirstName() + " " + patient.getLastName(),
                doctor.getFullName());
        return toDTO(saved);
    }

    public LabTestDTO updateLabTestStatus(Long id, String status) {
        LabTest labTest = labTestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lab test not found with id: " + id));

        LabTest.Status newStatus = LabTest.Status.valueOf(status.toUpperCase());
        labTest.setStatus(newStatus);

        if (newStatus == LabTest.Status.COMPLETED) {
            labTest.setCompletedAt(LocalDateTime.now());
        }

        LabTest updated = labTestRepository.save(labTest);
        log.info("Lab test {} status updated to '{}'", id, status);
        return toDTO(updated);
    }

    public LabTestDTO updateLabTestResult(Long id, String result, String resultNotes) {
        LabTest labTest = labTestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lab test not found with id: " + id));

        labTest.setResult(result);
        labTest.setResultNotes(resultNotes);
        labTest.setStatus(LabTest.Status.COMPLETED);
        labTest.setCompletedAt(LocalDateTime.now());

        LabTest updated = labTestRepository.save(labTest);
        log.info("Lab test {} result updated", id);
        return toDTO(updated);
    }

    public List<LabTestDTO> getAllLabTests() {
        return labTestRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<LabTestDTO> getLabTestsByPatient(Long patientId) {
        return labTestRepository.findByPatientIdOrderByOrderedAtDesc(patientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<LabTestDTO> getPendingLabTests() {
        return labTestRepository.findByStatusNot(LabTest.Status.COMPLETED).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public LabTestDTO getLabTestById(Long id) {
        LabTest labTest = labTestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lab test not found with id: " + id));
        return toDTO(labTest);
    }

    private LabTestDTO toDTO(LabTest labTest) {
        return LabTestDTO.builder()
                .id(labTest.getId())
                .patientId(labTest.getPatient().getId())
                .patientName(labTest.getPatient().getFirstName() + " " + labTest.getPatient().getLastName())
                .doctorId(labTest.getDoctor().getId())
                .doctorName(labTest.getDoctor().getFullName())
                .testName(labTest.getTestName())
                .testType(labTest.getTestType())
                .status(labTest.getStatus().name())
                .result(labTest.getResult())
                .resultNotes(labTest.getResultNotes())
                .orderedAt(labTest.getOrderedAt())
                .completedAt(labTest.getCompletedAt())
                .build();
    }
}
