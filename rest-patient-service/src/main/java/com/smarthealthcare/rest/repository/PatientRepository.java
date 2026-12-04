package com.smarthealthcare.rest.repository;

import com.smarthealthcare.rest.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByPatientCode(String patientCode);
    Page<Patient> findByFullNameContainingIgnoreCase(String name, Pageable pageable);
}
