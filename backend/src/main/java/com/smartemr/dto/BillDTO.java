package com.smartemr.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillDTO {

    private Long id;

    @NotNull(message = "Patient ID is required")
    private Long patientId;

    private String patientName;
    private String billNumber;
    private String items;

    @NotNull(message = "Total amount is required")
    private BigDecimal totalAmount;

    private BigDecimal discount;
    private BigDecimal finalAmount;
    private String status;
    private LocalDateTime paidAt;
    private LocalDateTime createdAt;
}
