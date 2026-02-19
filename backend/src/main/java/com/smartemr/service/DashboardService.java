package com.smartemr.service;

import com.smartemr.dto.AppointmentDTO;
import com.smartemr.dto.DashboardStatsDTO;
import com.smartemr.dto.PatientDTO;
import com.smartemr.repository.AppointmentRepository;
import com.smartemr.repository.BillRepository;
import com.smartemr.repository.LabTestRepository;
import com.smartemr.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabTestRepository labTestRepository;
    private final BillRepository billRepository;
    private final PatientService patientService;
    private final AppointmentService appointmentService;

    public DashboardStatsDTO getDashboardStats() {
        long totalPatients = patientRepository.count();
        long todayAppointments = appointmentRepository.countByAppointmentDate(LocalDate.now());
        long pendingLabTests = labTestRepository.countPendingTests();
        long pendingBills = billRepository.countPendingBills();

        List<PatientDTO> recentPatients = patientRepository.findRecentPatients().stream()
                .limit(5)
                .map(patientService::toDTO)
                .collect(Collectors.toList());

        List<AppointmentDTO> todayAppointmentsList = appointmentRepository.findByAppointmentDate(LocalDate.now()).stream()
                .map(appointmentService::toDTO)
                .collect(Collectors.toList());

        log.debug("Dashboard stats: patients={}, todayAppts={}, pendingTests={}, pendingBills={}",
                totalPatients, todayAppointments, pendingLabTests, pendingBills);

        return DashboardStatsDTO.builder()
                .totalPatients(totalPatients)
                .todayAppointments(todayAppointments)
                .pendingLabTests(pendingLabTests)
                .pendingBills(pendingBills)
                .recentPatients(recentPatients)
                .todayAppointmentsList(todayAppointmentsList)
                .build();
    }
}
