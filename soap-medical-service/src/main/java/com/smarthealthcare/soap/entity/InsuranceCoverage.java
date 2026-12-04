package com.smarthealthcare.soap.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "insurance_coverages")
public class InsuranceCoverage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String patientIdentifier;

    @Column(nullable = false)
    private String patientFullName;

    @Column(nullable = false)
    private String codeVignette;

    @Column(nullable = false)
    private String regime; // FILIERE_PUBLIQUE, FILIERE_PRIVEE, MEDECIN_FAMILLE

    private boolean active = true;
    private double tauxRemboursement = 70.0;
    private double plafondAnnuel = 3000.0;
    private double montantConsomme = 0.0;
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPatientIdentifier() { return patientIdentifier; }
    public void setPatientIdentifier(String patientIdentifier) { this.patientIdentifier = patientIdentifier; }
    public String getPatientFullName() { return patientFullName; }
    public void setPatientFullName(String patientFullName) { this.patientFullName = patientFullName; }
    public String getCodeVignette() { return codeVignette; }
    public void setCodeVignette(String codeVignette) { this.codeVignette = codeVignette; }
    public String getRegime() { return regime; }
    public void setRegime(String regime) { this.regime = regime; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public double getTauxRemboursement() { return tauxRemboursement; }
    public void setTauxRemboursement(double tauxRemboursement) { this.tauxRemboursement = tauxRemboursement; }
    public double getPlafondAnnuel() { return plafondAnnuel; }
    public void setPlafondAnnuel(double plafondAnnuel) { this.plafondAnnuel = plafondAnnuel; }
    public double getMontantConsomme() { return montantConsomme; }
    public void setMontantConsomme(double montantConsomme) { this.montantConsomme = montantConsomme; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
