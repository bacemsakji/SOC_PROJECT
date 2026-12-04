package com.smarthealthcare.soap.repository;

import com.smarthealthcare.soap.entity.CareSheet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CareSheetRepository extends JpaRepository<CareSheet, Long> {
}
