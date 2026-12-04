package com.smarthealthcare.rest.repository;

import com.smarthealthcare.rest.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
}
