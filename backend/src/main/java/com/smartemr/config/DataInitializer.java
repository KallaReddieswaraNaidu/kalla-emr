package com.smartemr.config;

import com.smartemr.model.*;
import com.smartemr.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private LabTestRepository labTestRepository;

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private VitalSignRepository vitalSignRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Only seed if no users exist
        if (userRepository.count() > 0) {
            return;
        }

        // --- USERS ---
        User admin = userRepository.save(User.builder()
                .username("admin")
                .email("admin@smartemr.com")
                .password(passwordEncoder.encode("admin123"))
                .fullName("System Administrator")
                .role(User.Role.ADMIN)
                .department("Administration")
                .build());

        User doctor1 = userRepository.save(User.builder()
                .username("doctor1")
                .email("arun.kumar@smartemr.com")
                .password(passwordEncoder.encode("doctor123"))
                .fullName("Dr. Arun Kumar")
                .role(User.Role.DOCTOR)
                .department("General Medicine")
                .build());

        User doctor2 = userRepository.save(User.builder()
                .username("doctor2")
                .email("meera.patel@smartemr.com")
                .password(passwordEncoder.encode("doctor123"))
                .fullName("Dr. Meera Patel")
                .role(User.Role.DOCTOR)
                .department("Pediatrics")
                .build());

        User receptionist = userRepository.save(User.builder()
                .username("reception1")
                .email("reception@smartemr.com")
                .password(passwordEncoder.encode("reception123"))
                .fullName("Anjali Verma")
                .role(User.Role.RECEPTIONIST)
                .department("Front Desk")
                .build());

        // --- PATIENTS ---
        Patient priya = patientRepository.save(Patient.builder()
                .healthId("HID-10001")
                .firstName("Priya")
                .lastName("Sharma")
                .dateOfBirth(LocalDate.of(1990, 5, 15))
                .gender("Female")
                .phone("9876543210")
                .email("priya.sharma@email.com")
                .address("42, MG Road, Bengaluru, Karnataka 560001")
                .bloodGroup("B+")
                .allergies("Penicillin")
                .build());

        Patient amit = patientRepository.save(Patient.builder()
                .healthId("HID-10002")
                .firstName("Amit")
                .lastName("Patel")
                .dateOfBirth(LocalDate.of(1985, 8, 22))
                .gender("Male")
                .phone("9876543211")
                .email("amit.patel@email.com")
                .address("15, Ashram Road, Ahmedabad, Gujarat 380009")
                .bloodGroup("O+")
                .allergies("")
                .build());

        Patient sneha = patientRepository.save(Patient.builder()
                .healthId("HID-10003")
                .firstName("Sneha")
                .lastName("Reddy")
                .dateOfBirth(LocalDate.of(1995, 3, 10))
                .gender("Female")
                .phone("9876543212")
                .email("sneha.reddy@email.com")
                .address("78, Jubilee Hills, Hyderabad, Telangana 500033")
                .bloodGroup("A+")
                .allergies("Sulfa drugs")
                .build());

        Patient vikram = patientRepository.save(Patient.builder()
                .healthId("HID-10004")
                .firstName("Vikram")
                .lastName("Singh")
                .dateOfBirth(LocalDate.of(1978, 11, 5))
                .gender("Male")
                .phone("9876543213")
                .email("vikram.singh@email.com")
                .address("23, Sector 17, Chandigarh 160017")
                .bloodGroup("AB+")
                .allergies("")
                .build());

        Patient ananya = patientRepository.save(Patient.builder()
                .healthId("HID-10005")
                .firstName("Ananya")
                .lastName("Gupta")
                .dateOfBirth(LocalDate.of(2000, 7, 20))
                .gender("Female")
                .phone("9876543214")
                .email("ananya.gupta@email.com")
                .address("56, Connaught Place, New Delhi 110001")
                .bloodGroup("O-")
                .allergies("Aspirin")
                .build());

        Patient rahul = patientRepository.save(Patient.builder()
                .healthId("HID-10006")
                .firstName("Rahul")
                .lastName("Desai")
                .dateOfBirth(LocalDate.of(1988, 1, 30))
                .gender("Male")
                .phone("9876543215")
                .email("rahul.desai@email.com")
                .address("12, FC Road, Pune, Maharashtra 411004")
                .bloodGroup("B-")
                .allergies("")
                .build());

        Patient kavita = patientRepository.save(Patient.builder()
                .healthId("HID-10007")
                .firstName("Kavita")
                .lastName("Iyer")
                .dateOfBirth(LocalDate.of(1992, 9, 12))
                .gender("Female")
                .phone("9876543216")
                .email("kavita.iyer@email.com")
                .address("34, Anna Nagar, Chennai, Tamil Nadu 600040")
                .bloodGroup("A-")
                .allergies("Latex")
                .build());

        Patient arjun = patientRepository.save(Patient.builder()
                .healthId("HID-10008")
                .firstName("Arjun")
                .lastName("Nair")
                .dateOfBirth(LocalDate.of(1982, 4, 25))
                .gender("Male")
                .phone("9876543217")
                .email("arjun.nair@email.com")
                .address("67, MG Road, Kochi, Kerala 682016")
                .bloodGroup("O+")
                .allergies("")
                .build());

        List<Patient> patients = List.of(priya, amit, sneha, vikram, ananya, rahul, kavita, arjun);

        // --- APPOINTMENTS (today) ---
        LocalDate today = LocalDate.now();

        Appointment appt1 = appointmentRepository.save(Appointment.builder()
                .patient(priya)
                .doctor(doctor1)
                .appointmentDate(today)
                .timeSlot("09:00 AM")
                .status(Appointment.Status.COMPLETED)
                .notes("Follow-up for fever and cold symptoms")
                .build());

        Appointment appt2 = appointmentRepository.save(Appointment.builder()
                .patient(amit)
                .doctor(doctor1)
                .appointmentDate(today)
                .timeSlot("10:00 AM")
                .status(Appointment.Status.SCHEDULED)
                .notes("Routine health checkup")
                .build());

        Appointment appt3 = appointmentRepository.save(Appointment.builder()
                .patient(sneha)
                .doctor(doctor2)
                .appointmentDate(today)
                .timeSlot("10:30 AM")
                .status(Appointment.Status.SCHEDULED)
                .notes("Skin rash consultation")
                .build());

        Appointment appt4 = appointmentRepository.save(Appointment.builder()
                .patient(vikram)
                .doctor(doctor1)
                .appointmentDate(today)
                .timeSlot("11:30 AM")
                .status(Appointment.Status.SCHEDULED)
                .notes("Blood pressure monitoring")
                .build());

        Appointment appt5 = appointmentRepository.save(Appointment.builder()
                .patient(ananya)
                .doctor(doctor2)
                .appointmentDate(today)
                .timeSlot("02:00 PM")
                .status(Appointment.Status.SCHEDULED)
                .notes("Migraine treatment review")
                .build());

        appointmentRepository.save(Appointment.builder()
                .patient(rahul)
                .doctor(doctor1)
                .appointmentDate(today)
                .timeSlot("03:00 PM")
                .status(Appointment.Status.SCHEDULED)
                .notes("Knee pain evaluation")
                .build());

        // Past appointments
        appointmentRepository.save(Appointment.builder()
                .patient(kavita)
                .doctor(doctor2)
                .appointmentDate(today.minusDays(1))
                .timeSlot("11:00 AM")
                .status(Appointment.Status.COMPLETED)
                .notes("Annual physical exam")
                .build());

        appointmentRepository.save(Appointment.builder()
                .patient(arjun)
                .doctor(doctor1)
                .appointmentDate(today.minusDays(2))
                .timeSlot("09:30 AM")
                .status(Appointment.Status.COMPLETED)
                .notes("Diabetes management follow-up")
                .build());

        // --- PRESCRIPTIONS ---
        prescriptionRepository.save(Prescription.builder()
                .patient(priya)
                .doctor(doctor1)
                .appointment(appt1)
                .diagnosis("Upper Respiratory Tract Infection")
                .medications("[{\"name\":\"Paracetamol 500mg\",\"dosage\":\"1 tablet\",\"frequency\":\"3 times a day\",\"duration\":\"5 days\"},{\"name\":\"Cetirizine 10mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Once at night\",\"duration\":\"5 days\"},{\"name\":\"Ambroxol Syrup\",\"dosage\":\"10ml\",\"frequency\":\"2 times a day\",\"duration\":\"5 days\"}]")
                .notes("Advised rest and plenty of fluids. Review after 5 days if symptoms persist.")
                .build());

        prescriptionRepository.save(Prescription.builder()
                .patient(vikram)
                .doctor(doctor1)
                .diagnosis("Hypertension Stage 1")
                .medications("[{\"name\":\"Amlodipine 5mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Once daily morning\",\"duration\":\"30 days\"},{\"name\":\"Telmisartan 40mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Once daily morning\",\"duration\":\"30 days\"}]")
                .notes("Low salt diet recommended. Monitor BP daily. Follow up in 1 month.")
                .build());

        prescriptionRepository.save(Prescription.builder()
                .patient(ananya)
                .doctor(doctor2)
                .diagnosis("Migraine without Aura")
                .medications("[{\"name\":\"Sumatriptan 50mg\",\"dosage\":\"1 tablet\",\"frequency\":\"As needed for migraine\",\"duration\":\"As needed\"},{\"name\":\"Propranolol 20mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Twice daily\",\"duration\":\"30 days\"}]")
                .notes("Avoid triggers: bright lights, stress, skipping meals. Maintain headache diary.")
                .build());

        prescriptionRepository.save(Prescription.builder()
                .patient(arjun)
                .doctor(doctor1)
                .diagnosis("Type 2 Diabetes Mellitus")
                .medications("[{\"name\":\"Metformin 500mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Twice daily after meals\",\"duration\":\"30 days\"},{\"name\":\"Glimepiride 1mg\",\"dosage\":\"1 tablet\",\"frequency\":\"Once daily before breakfast\",\"duration\":\"30 days\"}]")
                .notes("Strict diabetic diet. Regular exercise 30 mins daily. Monitor fasting blood sugar weekly.")
                .build());

        // --- LAB TESTS ---
        labTestRepository.save(LabTest.builder()
                .patient(priya)
                .doctor(doctor1)
                .testName("Complete Blood Count")
                .testType("Hematology")
                .status(LabTest.Status.COMPLETED)
                .result("WBC: 8500/uL, RBC: 4.5M/uL, Hemoglobin: 12.5 g/dL, Platelets: 250000/uL")
                .resultNotes("All values within normal range")
                .completedAt(LocalDateTime.now().minusHours(3))
                .build());

        labTestRepository.save(LabTest.builder()
                .patient(amit)
                .doctor(doctor1)
                .testName("Lipid Profile")
                .testType("Biochemistry")
                .status(LabTest.Status.ORDERED)
                .build());

        labTestRepository.save(LabTest.builder()
                .patient(vikram)
                .doctor(doctor1)
                .testName("Renal Function Test")
                .testType("Biochemistry")
                .status(LabTest.Status.SAMPLE_COLLECTED)
                .build());

        labTestRepository.save(LabTest.builder()
                .patient(ananya)
                .doctor(doctor2)
                .testName("Thyroid Profile")
                .testType("Endocrinology")
                .status(LabTest.Status.IN_PROGRESS)
                .build());

        labTestRepository.save(LabTest.builder()
                .patient(arjun)
                .doctor(doctor1)
                .testName("HbA1c")
                .testType("Biochemistry")
                .status(LabTest.Status.COMPLETED)
                .result("HbA1c: 7.2%")
                .resultNotes("Slightly above target. Medication adjustment recommended.")
                .completedAt(LocalDateTime.now().minusDays(1))
                .build());

        labTestRepository.save(LabTest.builder()
                .patient(kavita)
                .doctor(doctor2)
                .testName("Urine Routine")
                .testType("Pathology")
                .status(LabTest.Status.ORDERED)
                .build());

        // --- BILLS ---
        billRepository.save(Bill.builder()
                .patient(priya)
                .billNumber("BILL0001")
                .items("[{\"description\":\"Consultation Fee - Dr. Arun Kumar\",\"amount\":500},{\"description\":\"CBC Test\",\"amount\":350},{\"description\":\"Medications\",\"amount\":280}]")
                .totalAmount(new BigDecimal("1130.00"))
                .discount(new BigDecimal("100.00"))
                .finalAmount(new BigDecimal("1030.00"))
                .status(Bill.Status.PAID)
                .paidAt(LocalDateTime.now().minusHours(2))
                .build());

        billRepository.save(Bill.builder()
                .patient(vikram)
                .billNumber("BILL0002")
                .items("[{\"description\":\"Consultation Fee - Dr. Arun Kumar\",\"amount\":500},{\"description\":\"Renal Function Test\",\"amount\":600},{\"description\":\"BP Monitoring\",\"amount\":200}]")
                .totalAmount(new BigDecimal("1300.00"))
                .discount(new BigDecimal("0.00"))
                .finalAmount(new BigDecimal("1300.00"))
                .status(Bill.Status.PENDING)
                .build());

        billRepository.save(Bill.builder()
                .patient(ananya)
                .billNumber("BILL0003")
                .items("[{\"description\":\"Consultation Fee - Dr. Meera Patel\",\"amount\":500},{\"description\":\"Thyroid Profile\",\"amount\":450}]")
                .totalAmount(new BigDecimal("950.00"))
                .discount(new BigDecimal("50.00"))
                .finalAmount(new BigDecimal("900.00"))
                .status(Bill.Status.PENDING)
                .build());

        billRepository.save(Bill.builder()
                .patient(arjun)
                .billNumber("BILL0004")
                .items("[{\"description\":\"Consultation Fee - Dr. Arun Kumar\",\"amount\":500},{\"description\":\"HbA1c Test\",\"amount\":500},{\"description\":\"Medications\",\"amount\":750}]")
                .totalAmount(new BigDecimal("1750.00"))
                .discount(new BigDecimal("150.00"))
                .finalAmount(new BigDecimal("1600.00"))
                .status(Bill.Status.PAID)
                .paidAt(LocalDateTime.now().minusDays(1))
                .build());

        billRepository.save(Bill.builder()
                .patient(amit)
                .billNumber("BILL0005")
                .items("[{\"description\":\"Consultation Fee - Dr. Arun Kumar\",\"amount\":500},{\"description\":\"Lipid Profile\",\"amount\":450}]")
                .totalAmount(new BigDecimal("950.00"))
                .discount(new BigDecimal("0.00"))
                .finalAmount(new BigDecimal("950.00"))
                .status(Bill.Status.PENDING)
                .build());

        // --- VITAL SIGNS ---
        vitalSignRepository.save(VitalSign.builder()
                .patient(priya)
                .bloodPressure("120/80")
                .heartRate(72)
                .temperature(98.6)
                .weight(58.0)
                .height(162.0)
                .oxygenSaturation(98)
                .recordedBy(doctor1)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(vikram)
                .bloodPressure("145/92")
                .heartRate(84)
                .temperature(98.4)
                .weight(82.0)
                .height(175.0)
                .oxygenSaturation(97)
                .recordedBy(doctor1)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(ananya)
                .bloodPressure("110/70")
                .heartRate(68)
                .temperature(98.2)
                .weight(52.0)
                .height(158.0)
                .oxygenSaturation(99)
                .recordedBy(doctor2)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(arjun)
                .bloodPressure("130/85")
                .heartRate(78)
                .temperature(98.8)
                .weight(76.0)
                .height(170.0)
                .oxygenSaturation(97)
                .recordedBy(doctor1)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(amit)
                .bloodPressure("118/76")
                .heartRate(70)
                .temperature(98.4)
                .weight(72.0)
                .height(168.0)
                .oxygenSaturation(98)
                .recordedBy(doctor1)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(sneha)
                .bloodPressure("115/75")
                .heartRate(74)
                .temperature(98.6)
                .weight(55.0)
                .height(160.0)
                .oxygenSaturation(99)
                .recordedBy(doctor2)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(kavita)
                .bloodPressure("122/78")
                .heartRate(76)
                .temperature(98.5)
                .weight(60.0)
                .height(155.0)
                .oxygenSaturation(98)
                .recordedBy(doctor2)
                .build());

        vitalSignRepository.save(VitalSign.builder()
                .patient(rahul)
                .bloodPressure("125/82")
                .heartRate(80)
                .temperature(98.3)
                .weight(78.0)
                .height(172.0)
                .oxygenSaturation(97)
                .recordedBy(doctor1)
                .build());

        System.out.println("=== SmartEMR Data Initialization Complete ===");
        System.out.println("Users: 4 (1 admin, 2 doctors, 1 receptionist)");
        System.out.println("Patients: 8");
        System.out.println("Appointments: 8");
        System.out.println("Prescriptions: 4");
        System.out.println("Lab Tests: 6");
        System.out.println("Bills: 5");
        System.out.println("Vital Signs: 8");
        System.out.println("============================================");
    }
}
