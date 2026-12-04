package com.smarthealthcare.soap.repository;

import com.smarthealthcare.soap.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findByPatientIdentifier(String patientIdentifier);
}
