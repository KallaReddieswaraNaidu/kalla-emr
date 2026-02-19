package com.smartemr.service;

import com.smartemr.dto.PrescriptionDTO;
import com.smartemr.model.Appointment;
import com.smartemr.model.Patient;
import com.smartemr.model.Prescription;
import com.smartemr.model.User;
import com.smartemr.repository.AppointmentRepository;
import com.smartemr.repository.PatientRepository;
import com.smartemr.repository.PrescriptionRepository;
import com.smartemr.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    public PrescriptionDTO createPrescription(PrescriptionDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + dto.getPatientId()));

        User doctor = userRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found with id: " + dto.getDoctorId()));

        Prescription prescription = Prescription.builder()
                .patient(patient)
                .doctor(doctor)
                .diagnosis(dto.getDiagnosis())
                .medications(dto.getMedications())
                .notes(dto.getNotes())
                .build();

        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + dto.getAppointmentId()));
            prescription.setAppointment(appointment);
        }

        Prescription saved = prescriptionRepository.save(prescription);
        log.info("Prescription created for patient '{}' by Dr. '{}'",
                patient.getFirstName() + " " + patient.getLastName(), doctor.getFullName());
        return toDTO(saved);
    }

    public List<PrescriptionDTO> getAllPrescriptions() {
        return prescriptionRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PrescriptionDTO> getPrescriptionsByPatient(Long patientId) {
        return prescriptionRepository.findByPatientIdOrderByPrescribedAtDesc(patientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PrescriptionDTO> getPrescriptionsByDoctor(Long doctorId) {
        return prescriptionRepository.findByDoctorIdOrderByPrescribedAtDesc(doctorId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public PrescriptionDTO getPrescriptionById(Long id) {
        Prescription prescription = prescriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prescription not found with id: " + id));
        return toDTO(prescription);
    }

    private PrescriptionDTO toDTO(Prescription prescription) {
        return PrescriptionDTO.builder()
                .id(prescription.getId())
                .patientId(prescription.getPatient().getId())
                .patientName(prescription.getPatient().getFirstName() + " " + prescription.getPatient().getLastName())
                .doctorId(prescription.getDoctor().getId())
                .doctorName(prescription.getDoctor().getFullName())
                .appointmentId(prescription.getAppointment() != null ? prescription.getAppointment().getId() : null)
                .diagnosis(prescription.getDiagnosis())
                .medications(prescription.getMedications())
                .notes(prescription.getNotes())
                .prescribedAt(prescription.getPrescribedAt())
                .build();
    }
}
