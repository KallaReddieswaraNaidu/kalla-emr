package com.smartemr.repository;

import com.smartemr.model.Bill;
import com.smartemr.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {

    List<Bill> findByPatient(Patient patient);

    List<Bill> findByPatientId(Long patientId);

    Optional<Bill> findByBillNumber(String billNumber);

    List<Bill> findByStatus(Bill.Status status);

    List<Bill> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    @Query("SELECT COUNT(b) FROM Bill b WHERE b.status = 'PENDING'")
    long countPendingBills();

    @Query("SELECT COALESCE(MAX(CAST(SUBSTRING(b.billNumber, 5) AS int)), 0) FROM Bill b")
    int findMaxBillNumber();
}
