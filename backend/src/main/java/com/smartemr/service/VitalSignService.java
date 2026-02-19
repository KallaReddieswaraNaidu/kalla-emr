package com.smartemr.service;

import com.smartemr.dto.VitalSignDTO;
import com.smartemr.model.Patient;
import com.smartemr.model.User;
import com.smartemr.model.VitalSign;
import com.smartemr.repository.PatientRepository;
import com.smartemr.repository.UserRepository;
import com.smartemr.repository.VitalSignRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VitalSignService {

    private final VitalSignRepository vitalSignRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    public VitalSignDTO recordVitals(VitalSignDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + dto.getPatientId()));

        VitalSign vitalSign = VitalSign.builder()
                .patient(patient)
                .bloodPressure(dto.getBloodPressure())
                .heartRate(dto.getHeartRate())
                .temperature(dto.getTemperature())
                .weight(dto.getWeight())
                .height(dto.getHeight())
                .oxygenSaturation(dto.getOxygenSaturation())
                .build();

        if (dto.getRecordedById() != null) {
            User recordedBy = userRepository.findById(dto.getRecordedById())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + dto.getRecordedById()));
            vitalSign.setRecordedBy(recordedBy);
        }

        VitalSign saved = vitalSignRepository.save(vitalSign);
        log.info("Vital signs recorded for patient '{}'", patient.getFirstName() + " " + patient.getLastName());
        return toDTO(saved);
    }

    public List<VitalSignDTO> getAllVitals() {
        return vitalSignRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<VitalSignDTO> getVitalsByPatient(Long patientId) {
        return vitalSignRepository.findByPatientIdOrderByRecordedAtDesc(patientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private VitalSignDTO toDTO(VitalSign vitalSign) {
        VitalSignDTO.VitalSignDTOBuilder builder = VitalSignDTO.builder()
                .id(vitalSign.getId())
                .patientId(vitalSign.getPatient().getId())
                .patientName(vitalSign.getPatient().getFirstName() + " " + vitalSign.getPatient().getLastName())
                .bloodPressure(vitalSign.getBloodPressure())
                .heartRate(vitalSign.getHeartRate())
                .temperature(vitalSign.getTemperature())
                .weight(vitalSign.getWeight())
                .height(vitalSign.getHeight())
                .oxygenSaturation(vitalSign.getOxygenSaturation())
                .recordedAt(vitalSign.getRecordedAt());

        if (vitalSign.getRecordedBy() != null) {
            builder.recordedById(vitalSign.getRecordedBy().getId());
            builder.recordedByName(vitalSign.getRecordedBy().getFullName());
        }

        return builder.build();
    }
}
