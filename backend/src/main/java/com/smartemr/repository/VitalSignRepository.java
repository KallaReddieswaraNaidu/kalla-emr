package com.smartemr.repository;

import com.smartemr.model.Patient;
import com.smartemr.model.VitalSign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VitalSignRepository extends JpaRepository<VitalSign, Long> {

    List<VitalSign> findByPatient(Patient patient);

    List<VitalSign> findByPatientId(Long patientId);

    List<VitalSign> findByPatientIdOrderByRecordedAtDesc(Long patientId);

    List<VitalSign> findByRecordedById(Long userId);
}
