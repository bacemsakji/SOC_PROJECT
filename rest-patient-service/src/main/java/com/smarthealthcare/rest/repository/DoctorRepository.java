package com.smarthealthcare.rest.repository;

import com.smarthealthcare.rest.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findByAvailableForEmergencyTrue();
}
