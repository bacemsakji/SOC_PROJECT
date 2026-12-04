package com.smarthealthcare.soap.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "medical_acts")
public class MedicalAct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String codeActe;

    @Column(nullable = false)
    private String libelle;

    private double tarifConventionnel;
    private boolean eligibleCnam = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCodeActe() { return codeActe; }
    public void setCodeActe(String codeActe) { this.codeActe = codeActe; }
    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }
    public double getTarifConventionnel() { return tarifConventionnel; }
    public void setTarifConventionnel(double tarifConventionnel) { this.tarifConventionnel = tarifConventionnel; }
    public boolean isEligibleCnam() { return eligibleCnam; }
    public void setEligibleCnam(boolean eligibleCnam) { this.eligibleCnam = eligibleCnam; }
}
