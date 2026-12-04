package com.smarthealthcare.rest.config;

import com.smarthealthcare.rest.entity.*;
import com.smarthealthcare.rest.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final DoctorRepository doctorRepo;
    private final PatientRepository patientRepo;
    private final AppointmentRepository appointmentRepo;
    private final PrescriptionRepository prescriptionRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepo, DepartmentRepository deptRepo, DoctorRepository doctorRepo,
                      PatientRepository patientRepo, AppointmentRepository appointmentRepo,
                      PrescriptionRepository prescriptionRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.doctorRepo = doctorRepo;
        this.patientRepo = patientRepo;
        this.appointmentRepo = appointmentRepo;
        this.prescriptionRepo = prescriptionRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() == 0) {
            User admin = new User();
            admin.setEmail("admin@smarthealth.tn");
            admin.setPassword(passwordEncoder.encode("Admin123!"));
            admin.setFullName("Admin Système");
            admin.setRole("ADMIN");
            admin.setLinkedIdentifier("ADM-001");

            User doctor = new User();
            doctor.setEmail("doctor@smarthealth.tn");
            doctor.setPassword(passwordEncoder.encode("Doctor123!"));
            doctor.setFullName("Dr. Sami Khelifi");
            doctor.setRole("DOCTOR");
            doctor.setLinkedIdentifier("DOC-2001");

            User patient = new User();
            patient.setEmail("patient@smarthealth.tn");
            patient.setPassword(passwordEncoder.encode("Patient123!"));
            patient.setFullName("Youssef Ben Ali");
            patient.setRole("PATIENT");
            patient.setLinkedIdentifier("PAT-1001");

            userRepo.saveAll(List.of(admin, doctor, patient));
        }

        if (deptRepo.count() == 0) {
            Department d1 = new Department();
            d1.setName("Cardiologie");
            d1.setDescription("Soins intensifs et suivi cardiaque");
            d1.setHeadDoctor("Dr. Sami Khelifi");
            d1.setBedCapacity(30);
            d1.setOccupiedBeds(22);

            Department d2 = new Department();
            d2.setName("Pneumologie");
            d2.setDescription("Maladies respiratoires et oxymétrie");
            d2.setHeadDoctor("Dr. Leila Mansouri");
            d2.setBedCapacity(25);
            d2.setOccupiedBeds(16);

            Department d3 = new Department();
            d3.setName("Urgences & Télémédecine");
            d3.setDescription("Interventions d'urgence à domicile");
            d3.setHeadDoctor("Dr. Karim Bouazizi");
            d3.setBedCapacity(20);
            d3.setOccupiedBeds(12);

            deptRepo.saveAll(List.of(d1, d2, d3));
        }

        if (doctorRepo.count() == 0) {
            Doctor doc1 = new Doctor();
            doc1.setDoctorCode("DOC-2001");
            doc1.setFullName("Dr. Sami Khelifi");
            doc1.setSpecialty("Cardiologie");
            doc1.setDepartment("Cardiologie");
            doc1.setEmail("doctor@smarthealth.tn");
            doc1.setPhone("+216 71 100 201");
            doc1.setAvailableForEmergency(true);

            Doctor doc2 = new Doctor();
            doc2.setDoctorCode("DOC-2002");
            doc2.setFullName("Dr. Leila Mansouri");
            doc2.setSpecialty("Pneumologie");
            doc2.setDepartment("Pneumologie");
            doc2.setEmail("leila.mansouri@smarthealth.tn");
            doc2.setPhone("+216 71 100 202");
            doc2.setAvailableForEmergency(true);

            doctorRepo.saveAll(List.of(doc1, doc2));
        }

        if (patientRepo.count() == 0) {
            Patient p1 = new Patient();
            p1.setPatientCode("PAT-1001");
            p1.setFullName("Youssef Ben Ali");
            p1.setAge(58);
            p1.setGender("M");
            p1.setEmail("patient@smarthealth.tn");
            p1.setPhone("+216 55 234 567");
            p1.setAddress("14 Avenue Habib Bourguiba, Tunis");
            p1.setEmergencyContactName("Salma Ben Ali");
            p1.setEmergencyContactPhone("+216 55 987 654");
            p1.setBloodType("O+");
            p1.setDepartment("Cardiologie");

            Patient p2 = new Patient();
            p2.setPatientCode("PAT-1002");
            p2.setFullName("Amira Trabelsi");
            p2.setAge(42);
            p2.setGender("F");
            p2.setEmail("amira.trabelsi@smarthealth.tn");
            p2.setPhone("+216 22 345 678");
            p2.setAddress("8 Rue de la Liberté, Ariana");
            p2.setEmergencyContactName("Hichem Trabelsi");
            p2.setEmergencyContactPhone("+216 22 111 222");
            p2.setBloodType("A+");
            p2.setDepartment("Pneumologie");

            Patient p3 = new Patient();
            p3.setPatientCode("PAT-1003");
            p3.setFullName("Mehdi Gharbi");
            p3.setAge(65);
            p3.setGender("M");
            p3.setEmail("mehdi.gharbi@smarthealth.tn");
            p3.setPhone("+216 98 456 789");
            p3.setAddress("22 Rue Ibn Khaldoun, Sousse");
            p3.setEmergencyContactName("Nadia Gharbi");
            p3.setEmergencyContactPhone("+216 98 333 444");
            p3.setBloodType("B+");
            p3.setDepartment("Cardiologie");

            patientRepo.saveAll(List.of(p1, p2, p3));
        }

        if (appointmentRepo.count() == 0) {
            Appointment a1 = new Appointment();
            a1.setPatientId(1L);
            a1.setDoctorId(1L);
            a1.setAppointmentDateTime("2026-12-06T10:00");
            a1.setType("CONSULTATION");
            a1.setStatus("SCHEDULED");
            a1.setReason("Suivi tension artérielle");
            appointmentRepo.save(a1);
        }

        if (prescriptionRepo.count() == 0) {
            Prescription pr1 = new Prescription();
            pr1.setPatientId(1L);
            pr1.setDoctorId(1L);
            pr1.setMedicationName("Amlodipine 5mg");
            pr1.setDosage("1 comprimé");
            pr1.setFrequency("1 fois par jour le matin");
            pr1.setDuration("3 mois");
            pr1.setIssuedDate("2026-11-15");
            pr1.setNotes("Surveiller la tension artérielle à domicile.");
            prescriptionRepo.save(pr1);
        }
    }
}
