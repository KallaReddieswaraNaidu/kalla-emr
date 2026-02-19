package com.smartemr.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {

    private long totalPatients;
    private long todayAppointments;
    private long pendingLabTests;
    private long pendingBills;
    private List<PatientDTO> recentPatients;
    private List<AppointmentDTO> todayAppointmentsList;
}
