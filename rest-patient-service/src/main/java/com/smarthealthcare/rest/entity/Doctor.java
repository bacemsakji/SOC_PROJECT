package com.smarthealthcare.rest.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "doctors")
public class Doctor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String doctorCode;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String specialty;

    private String department;
    private String email;
    private String phone;
    private boolean availableForEmergency = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDoctorCode() { return doctorCode; }
    public void setDoctorCode(String doctorCode) { this.doctorCode = doctorCode; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getSpecialty() { return specialty; }
    public void setSpecialty(String specialty) { this.specialty = specialty; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public boolean isAvailableForEmergency() { return availableForEmergency; }
    public void setAvailableForEmergency(boolean availableForEmergency) { this.availableForEmergency = availableForEmergency; }
}
