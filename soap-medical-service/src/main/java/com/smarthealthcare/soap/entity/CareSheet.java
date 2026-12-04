package com.smarthealthcare.soap.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "care_sheets")
public class CareSheet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String numeroFeuille;

    private String patientId;
    private String doctorId;
    private String codeActe;
    private double montant;
    private double montantRemboursable;
    private String datePrestation;
    private String dateEmission;
    private String statut;
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNumeroFeuille() { return numeroFeuille; }
    public void setNumeroFeuille(String numeroFeuille) { this.numeroFeuille = numeroFeuille; }
    public String getPatientId() { return patientId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }
    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }
    public String getCodeActe() { return codeActe; }
    public void setCodeActe(String codeActe) { this.codeActe = codeActe; }
    public double getMontant() { return montant; }
    public void setMontant(double montant) { this.montant = montant; }
    public double getMontantRemboursable() { return montantRemboursable; }
    public void setMontantRemboursable(double montantRemboursable) { this.montantRemboursable = montantRemboursable; }
    public String getDatePrestation() { return datePrestation; }
    public void setDatePrestation(String datePrestation) { this.datePrestation = datePrestation; }
    public String getDateEmission() { return dateEmission; }
    public void setDateEmission(String dateEmission) { this.dateEmission = dateEmission; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
