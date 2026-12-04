package com.smarthealthcare.soap.repository;

import com.smarthealthcare.soap.entity.InsuranceCoverage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface InsuranceCoverageRepository extends JpaRepository<InsuranceCoverage, Long> {
    Optional<InsuranceCoverage> findByPatientIdentifier(String patientIdentifier);
}
