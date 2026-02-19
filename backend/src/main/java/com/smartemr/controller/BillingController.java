package com.smartemr.controller;

import com.smartemr.dto.BillDTO;
import com.smartemr.service.BillingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
@Tag(name = "Billing", description = "Billing and payment management endpoints")
public class BillingController {

    private final BillingService billingService;

    @PostMapping
    @Operation(summary = "Create a bill", description = "Create a new bill for a patient")
    public ResponseEntity<BillDTO> createBill(@Valid @RequestBody BillDTO billDTO) {
        BillDTO created = billingService.createBill(billDTO);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    @Operation(summary = "Get all bills", description = "Retrieve all bills")
    public ResponseEntity<List<BillDTO>> getAllBills() {
        List<BillDTO> bills = billingService.getAllBills();
        return ResponseEntity.ok(bills);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get bill by ID", description = "Retrieve a specific bill by its ID")
    public ResponseEntity<BillDTO> getBillById(@PathVariable Long id) {
        BillDTO bill = billingService.getBillById(id);
        return ResponseEntity.ok(bill);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get bills by patient", description = "Retrieve all bills for a specific patient")
    public ResponseEntity<List<BillDTO>> getBillsByPatient(@PathVariable Long patientId) {
        List<BillDTO> bills = billingService.getBillsByPatient(patientId);
        return ResponseEntity.ok(bills);
    }

    @GetMapping("/pending")
    @Operation(summary = "Get pending bills", description = "Retrieve all pending (unpaid) bills")
    public ResponseEntity<List<BillDTO>> getPendingBills() {
        List<BillDTO> bills = billingService.getPendingBills();
        return ResponseEntity.ok(bills);
    }

    @PutMapping("/{id}/pay")
    @Operation(summary = "Pay a bill", description = "Mark a bill as paid")
    public ResponseEntity<BillDTO> payBill(@PathVariable Long id) {
        BillDTO paid = billingService.payBill(id);
        return ResponseEntity.ok(paid);
    }
}
