package com.smarthealthcare.soap.repository;

import com.smarthealthcare.soap.entity.MedicalAct;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MedicalActRepository extends JpaRepository<MedicalAct, Long> {
    Optional<MedicalAct> findByCodeActe(String codeActe);
}
