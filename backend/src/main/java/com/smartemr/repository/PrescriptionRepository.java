package com.smartemr.repository;

import com.smartemr.model.Patient;
import com.smartemr.model.Prescription;
import com.smartemr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    List<Prescription> findByPatient(Patient patient);

    List<Prescription> findByPatientId(Long patientId);

    List<Prescription> findByDoctor(User doctor);

    List<Prescription> findByDoctorId(Long doctorId);

    List<Prescription> findByAppointmentId(Long appointmentId);

    List<Prescription> findByPatientIdOrderByPrescribedAtDesc(Long patientId);

    List<Prescription> findByDoctorIdOrderByPrescribedAtDesc(Long doctorId);
}
