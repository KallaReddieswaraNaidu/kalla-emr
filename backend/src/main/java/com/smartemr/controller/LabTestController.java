package com.smartemr.controller;

import com.smartemr.dto.LabTestDTO;
import com.smartemr.service.LabTestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lab-tests")
@RequiredArgsConstructor
@Tag(name = "Lab Tests", description = "Laboratory test management endpoints")
public class LabTestController {

    private final LabTestService labTestService;

    @PostMapping
    @Operation(summary = "Order a lab test", description = "Order a new lab test for a patient")
    public ResponseEntity<LabTestDTO> orderLabTest(@Valid @RequestBody LabTestDTO labTestDTO) {
        LabTestDTO created = labTestService.orderLabTest(labTestDTO);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    @Operation(summary = "Get all lab tests", description = "Retrieve all lab tests")
    public ResponseEntity<List<LabTestDTO>> getAllLabTests() {
        List<LabTestDTO> labTests = labTestService.getAllLabTests();
        return ResponseEntity.ok(labTests);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get lab test by ID", description = "Retrieve a specific lab test by its ID")
    public ResponseEntity<LabTestDTO> getLabTestById(@PathVariable Long id) {
        LabTestDTO labTest = labTestService.getLabTestById(id);
        return ResponseEntity.ok(labTest);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get lab tests by patient", description = "Retrieve all lab tests for a specific patient")
    public ResponseEntity<List<LabTestDTO>> getLabTestsByPatient(@PathVariable Long patientId) {
        List<LabTestDTO> labTests = labTestService.getLabTestsByPatient(patientId);
        return ResponseEntity.ok(labTests);
    }

    @GetMapping("/pending")
    @Operation(summary = "Get pending lab tests", description = "Retrieve all lab tests that are not yet completed")
    public ResponseEntity<List<LabTestDTO>> getPendingLabTests() {
        List<LabTestDTO> labTests = labTestService.getPendingLabTests();
        return ResponseEntity.ok(labTests);
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update lab test status", description = "Update the status of a lab test (ORDERED, SAMPLE_COLLECTED, IN_PROGRESS, COMPLETED)")
    public ResponseEntity<LabTestDTO> updateLabTestStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusMap) {
        String status = statusMap.get("status");
        LabTestDTO updated = labTestService.updateLabTestStatus(id, status);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/result")
    @Operation(summary = "Update lab test result", description = "Update the result of a lab test and mark it as completed")
    public ResponseEntity<LabTestDTO> updateLabTestResult(
            @PathVariable Long id,
            @RequestBody Map<String, String> resultMap) {
        String result = resultMap.get("result");
        String resultNotes = resultMap.get("resultNotes");
        LabTestDTO updated = labTestService.updateLabTestResult(id, result, resultNotes);
        return ResponseEntity.ok(updated);
    }
}
