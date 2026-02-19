package com.smartemr.repository;

import com.smartemr.model.Appointment;
import com.smartemr.model.Patient;
import com.smartemr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatient(Patient patient);

    List<Appointment> findByPatientId(Long patientId);

    List<Appointment> findByDoctor(User doctor);

    List<Appointment> findByDoctorId(Long doctorId);

    List<Appointment> findByAppointmentDate(LocalDate date);

    List<Appointment> findByStatus(Appointment.Status status);

    List<Appointment> findByDoctorAndAppointmentDate(User doctor, LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date")
    List<Appointment> findByDoctorIdAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date")
    long countByAppointmentDate(@Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a ORDER BY a.appointmentDate DESC, a.timeSlot DESC")
    List<Appointment> findAllOrderByDateDesc();
}
