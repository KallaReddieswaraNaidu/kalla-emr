package com.smartemr.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VitalSignDTO {

    private Long id;

    @NotNull(message = "Patient ID is required")
    private Long patientId;

    private String patientName;
    private String bloodPressure;
    private Integer heartRate;
    private Double temperature;
    private Double weight;
    private Double height;
    private Integer oxygenSaturation;
    private LocalDateTime recordedAt;
    private Long recordedById;
    private String recordedByName;
}
