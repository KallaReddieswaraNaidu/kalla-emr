package com.smartemr.repository;

import com.smartemr.model.LabTest;
import com.smartemr.model.Patient;
import com.smartemr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LabTestRepository extends JpaRepository<LabTest, Long> {

    List<LabTest> findByPatient(Patient patient);

    List<LabTest> findByPatientId(Long patientId);

    List<LabTest> findByDoctor(User doctor);

    List<LabTest> findByDoctorId(Long doctorId);

    List<LabTest> findByStatus(LabTest.Status status);

    List<LabTest> findByPatientIdOrderByOrderedAtDesc(Long patientId);

    List<LabTest> findByTestType(String testType);

    @Query("SELECT COUNT(lt) FROM LabTest lt WHERE lt.status <> 'COMPLETED'")
    long countPendingTests();

    List<LabTest> findByStatusNot(LabTest.Status status);
}
