package com.smarthealthcare.rest.controller;

import com.smarthealthcare.rest.entity.Appointment;
import com.smarthealthcare.rest.repository.AppointmentRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentRepository appointmentRepo;

    public AppointmentController(AppointmentRepository appointmentRepo) {
        this.appointmentRepo = appointmentRepo;
    }

    @GetMapping
    public List<Appointment> listAll() {
        return appointmentRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getById(@PathVariable Long id) {
        return appointmentRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/patient/{patientId}")
    public List<Appointment> getByPatient(@PathVariable Long patientId) {
        return appointmentRepo.findByPatientId(patientId);
    }

    @GetMapping("/doctor/{doctorId}")
    public List<Appointment> getByDoctor(@PathVariable Long doctorId) {
        return appointmentRepo.findByDoctorId(doctorId);
    }

    @GetMapping("/available-slots")
    public List<String> getAvailableSlots(@RequestParam Long doctorId, @RequestParam String date) {
        List<String> allSlots = List.of(
                date + "T09:00", date + "T10:00", date + "T11:00",
                date + "T14:00", date + "T15:00", date + "T16:00"
        );
        return allSlots.stream()
                .filter(slot -> !appointmentRepo.existsByDoctorIdAndAppointmentDateTimeAndStatusNot(doctorId, slot, "CANCELLED"))
                .toList();
    }

    @PostMapping
    public ResponseEntity<Appointment> create(@Valid @RequestBody Appointment appointment) {
        if (!"EMERGENCY_HOME".equalsIgnoreCase(appointment.getType()) &&
                appointmentRepo.existsByDoctorIdAndAppointmentDateTimeAndStatusNot(
                        appointment.getDoctorId(), appointment.getAppointmentDateTime(), "CANCELLED")) {
            throw new IllegalStateException("Ce créneau est déjà réservé pour ce médecin (double-booking interdit).");
        }
        return ResponseEntity.status(201).body(appointmentRepo.save(appointment));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Appointment> update(@PathVariable Long id, @Valid @RequestBody Appointment updated) {
        return appointmentRepo.findById(id).map(existing -> {
            existing.setAppointmentDateTime(updated.getAppointmentDateTime());
            existing.setStatus(updated.getStatus());
            existing.setReason(updated.getReason());
            existing.setNotes(updated.getNotes());
            return ResponseEntity.ok(appointmentRepo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return appointmentRepo.findById(id).map(existing -> {
            existing.setStatus("CANCELLED");
            appointmentRepo.save(existing);
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
