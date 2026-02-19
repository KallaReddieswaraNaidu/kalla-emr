package com.smartemr.controller;

import com.smartemr.dto.VitalSignDTO;
import com.smartemr.service.VitalSignService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vitals")
@RequiredArgsConstructor
@Tag(name = "Vital Signs", description = "Patient vital signs recording and retrieval endpoints")
public class VitalSignController {

    private final VitalSignService vitalSignService;

    @PostMapping
    @Operation(summary = "Record vital signs", description = "Record vital signs for a patient")
    public ResponseEntity<VitalSignDTO> recordVitals(@Valid @RequestBody VitalSignDTO vitalSignDTO) {
        VitalSignDTO created = vitalSignService.recordVitals(vitalSignDTO);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    @Operation(summary = "Get all vital signs", description = "Retrieve all vital sign records")
    public ResponseEntity<List<VitalSignDTO>> getAllVitals() {
        List<VitalSignDTO> vitals = vitalSignService.getAllVitals();
        return ResponseEntity.ok(vitals);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get vitals by patient", description = "Retrieve all vital sign records for a specific patient")
    public ResponseEntity<List<VitalSignDTO>> getVitalsByPatient(@PathVariable Long patientId) {
        List<VitalSignDTO> vitals = vitalSignService.getVitalsByPatient(patientId);
        return ResponseEntity.ok(vitals);
    }
}
