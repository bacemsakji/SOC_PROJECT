package com.smarthealthcare.rest.repository;

import com.smarthealthcare.rest.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByDoctorId(Long doctorId);
    boolean existsByDoctorIdAndAppointmentDateTimeAndStatusNot(Long doctorId, String appointmentDateTime, String status);
}
