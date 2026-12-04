package com.smarthealthcare.rest.controller;

import com.smarthealthcare.rest.entity.Department;
import com.smarthealthcare.rest.entity.Doctor;
import com.smarthealthcare.rest.repository.DepartmentRepository;
import com.smarthealthcare.rest.repository.DoctorRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DoctorDepartmentController {

    private final DoctorRepository doctorRepo;
    private final DepartmentRepository departmentRepo;

    public DoctorDepartmentController(DoctorRepository doctorRepo, DepartmentRepository departmentRepo) {
        this.doctorRepo = doctorRepo;
        this.departmentRepo = departmentRepo;
    }

    @GetMapping("/doctors")
    public List<Doctor> listDoctors() {
        return doctorRepo.findAll();
    }

    @GetMapping("/doctors/{id}")
    public ResponseEntity<Doctor> getDoctor(@PathVariable Long id) {
        return doctorRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/doctors/available-emergency")
    public List<Doctor> listEmergencyDoctors() {
        return doctorRepo.findByAvailableForEmergencyTrue();
    }

    @GetMapping("/departments")
    public List<Department> listDepartments() {
        return departmentRepo.findAll();
    }
}
