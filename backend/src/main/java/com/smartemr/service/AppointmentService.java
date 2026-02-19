package com.smartemr.service;

import com.smartemr.dto.AppointmentDTO;
import com.smartemr.model.Appointment;
import com.smartemr.model.Patient;
import com.smartemr.model.User;
import com.smartemr.repository.AppointmentRepository;
import com.smartemr.repository.PatientRepository;
import com.smartemr.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    public AppointmentDTO scheduleAppointment(AppointmentDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + dto.getPatientId()));

        User doctor = userRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found with id: " + dto.getDoctorId()));

        if (doctor.getRole() != User.Role.DOCTOR) {
            throw new RuntimeException("User with id " + dto.getDoctorId() + " is not a doctor");
        }

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDate(dto.getAppointmentDate())
                .timeSlot(dto.getTimeSlot())
                .status(Appointment.Status.SCHEDULED)
                .notes(dto.getNotes())
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        log.info("Appointment scheduled for patient '{}' with Dr. '{}' on {}",
                patient.getFirstName() + " " + patient.getLastName(),
                doctor.getFullName(), dto.getAppointmentDate());
        return toDTO(saved);
    }

    public List<AppointmentDTO> getAllAppointments() {
        return appointmentRepository.findAllOrderByDateDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentDTO> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentDTO> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentDTO> getTodayAppointments() {
        return appointmentRepository.findByAppointmentDate(LocalDate.now()).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public AppointmentDTO updateAppointmentStatus(Long id, String status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));

        appointment.setStatus(Appointment.Status.valueOf(status.toUpperCase()));
        Appointment updated = appointmentRepository.save(appointment);
        log.info("Appointment {} status updated to '{}'", id, status);
        return toDTO(updated);
    }

    public AppointmentDTO toDTO(Appointment appointment) {
        return AppointmentDTO.builder()
                .id(appointment.getId())
                .patientId(appointment.getPatient().getId())
                .patientName(appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName())
                .doctorId(appointment.getDoctor().getId())
                .doctorName(appointment.getDoctor().getFullName())
                .appointmentDate(appointment.getAppointmentDate())
                .timeSlot(appointment.getTimeSlot())
                .status(appointment.getStatus().name())
                .notes(appointment.getNotes())
                .createdAt(appointment.getCreatedAt())
                .build();
    }
}
