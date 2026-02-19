package com.smartemr.service;

import com.smartemr.dto.BillDTO;
import com.smartemr.model.Bill;
import com.smartemr.model.Patient;
import com.smartemr.repository.BillRepository;
import com.smartemr.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillingService {

    private final BillRepository billRepository;
    private final PatientRepository patientRepository;

    public BillDTO createBill(BillDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + dto.getPatientId()));

        BigDecimal discount = dto.getDiscount() != null ? dto.getDiscount() : BigDecimal.ZERO;
        BigDecimal finalAmount = dto.getTotalAmount().subtract(discount);

        Bill bill = Bill.builder()
                .patient(patient)
                .billNumber(generateBillNumber())
                .items(dto.getItems())
                .totalAmount(dto.getTotalAmount())
                .discount(discount)
                .finalAmount(finalAmount)
                .status(Bill.Status.PENDING)
                .build();

        Bill saved = billRepository.save(bill);
        log.info("Bill '{}' created for patient '{}', amount: {}",
                saved.getBillNumber(),
                patient.getFirstName() + " " + patient.getLastName(),
                saved.getFinalAmount());
        return toDTO(saved);
    }

    public BillDTO payBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));

        if (bill.getStatus() == Bill.Status.PAID) {
            throw new RuntimeException("Bill " + bill.getBillNumber() + " is already paid");
        }

        bill.setStatus(Bill.Status.PAID);
        bill.setPaidAt(LocalDateTime.now());

        Bill updated = billRepository.save(bill);
        log.info("Bill '{}' marked as paid", updated.getBillNumber());
        return toDTO(updated);
    }

    public List<BillDTO> getAllBills() {
        return billRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<BillDTO> getBillsByPatient(Long patientId) {
        return billRepository.findByPatientIdOrderByCreatedAtDesc(patientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<BillDTO> getPendingBills() {
        return billRepository.findByStatus(Bill.Status.PENDING).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public BillDTO getBillById(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));
        return toDTO(bill);
    }

    private String generateBillNumber() {
        int maxNum = billRepository.findMaxBillNumber();
        return String.format("BILL%04d", maxNum + 1);
    }

    private BillDTO toDTO(Bill bill) {
        return BillDTO.builder()
                .id(bill.getId())
                .patientId(bill.getPatient().getId())
                .patientName(bill.getPatient().getFirstName() + " " + bill.getPatient().getLastName())
                .billNumber(bill.getBillNumber())
                .items(bill.getItems())
                .totalAmount(bill.getTotalAmount())
                .discount(bill.getDiscount())
                .finalAmount(bill.getFinalAmount())
                .status(bill.getStatus().name())
                .paidAt(bill.getPaidAt())
                .createdAt(bill.getCreatedAt())
                .build();
    }
}
