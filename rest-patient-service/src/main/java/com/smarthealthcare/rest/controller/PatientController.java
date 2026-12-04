package com.smarthealthcare.rest.controller;

import com.smarthealthcare.rest.entity.Patient;
import com.smarthealthcare.rest.repository.PatientRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientRepository patientRepo;

    public PatientController(PatientRepository patientRepo) {
        this.patientRepo = patientRepo;
    }

    @GetMapping
    public Page<Patient> list(@RequestParam(required = false) String search,
                              @RequestParam(defaultValue = "0") int page,
                              @RequestParam(defaultValue = "20") int size) {
        if (search != null && !search.isBlank()) {
            return patientRepo.findByFullNameContainingIgnoreCase(search, PageRequest.of(page, size));
        }
        return patientRepo.findAll(PageRequest.of(page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getById(@PathVariable Long id) {
        return patientRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<Patient> getByCode(@PathVariable String code) {
        return patientRepo.findByPatientCode(code)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Patient> create(@Valid @RequestBody Patient patient) {
        if (patient.getPatientCode() == null || patient.getPatientCode().isBlank()) {
            patient.setPatientCode("PAT-" + (1000 + patientRepo.count() + 1));
        }
        return ResponseEntity.status(201).body(patientRepo.save(patient));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Patient> update(@PathVariable Long id, @Valid @RequestBody Patient updated) {
        return patientRepo.findById(id).map(existing -> {
            existing.setFullName(updated.getFullName());
            existing.setAge(updated.getAge());
            existing.setGender(updated.getGender());
            existing.setEmail(updated.getEmail());
            existing.setPhone(updated.getPhone());
            existing.setAddress(updated.getAddress());
            existing.setEmergencyContactName(updated.getEmergencyContactName());
            existing.setEmergencyContactPhone(updated.getEmergencyContactPhone());
            existing.setBloodType(updated.getBloodType());
            existing.setDepartment(updated.getDepartment());
            return ResponseEntity.ok(patientRepo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!patientRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        patientRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
