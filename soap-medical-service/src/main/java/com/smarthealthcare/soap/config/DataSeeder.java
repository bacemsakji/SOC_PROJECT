package com.smarthealthcare.soap.config;

import com.smarthealthcare.soap.entity.InsuranceCoverage;
import com.smarthealthcare.soap.entity.MedicalAct;
import com.smarthealthcare.soap.entity.MedicalRecord;
import com.smarthealthcare.soap.repository.InsuranceCoverageRepository;
import com.smarthealthcare.soap.repository.MedicalActRepository;
import com.smarthealthcare.soap.repository.MedicalRecordRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final InsuranceCoverageRepository coverageRepo;
    private final MedicalActRepository actRepo;
    private final MedicalRecordRepository recordRepo;

    public DataSeeder(InsuranceCoverageRepository coverageRepo,
                      MedicalActRepository actRepo,
                      MedicalRecordRepository recordRepo) {
        this.coverageRepo = coverageRepo;
        this.actRepo = actRepo;
        this.recordRepo = recordRepo;
    }

    @Override
    public void run(String... args) {
        if (actRepo.count() == 0) {
            MedicalAct a1 = new MedicalAct();
            a1.setCodeActe("ACT-CONS-01");
            a1.setLibelle("Consultation Médecine Générale");
            a1.setTarifConventionnel(40.0);
            a1.setEligibleCnam(true);

            MedicalAct a2 = new MedicalAct();
            a2.setCodeActe("ACT-URG-99");
            a2.setLibelle("Intervention d'Urgence à Domicile");
            a2.setTarifConventionnel(150.0);
            a2.setEligibleCnam(true);

            MedicalAct a3 = new MedicalAct();
            a3.setCodeActe("ACT-CARD-02");
            a3.setLibelle("Électrocardiogramme & Suivi Cardiologique");
            a3.setTarifConventionnel(85.0);
            a3.setEligibleCnam(true);

            MedicalAct a4 = new MedicalAct();
            a4.setCodeActe("ACT-PNEU-03");
            a4.setLibelle("Bilan Respiratoire & Oxymétrie");
            a4.setTarifConventionnel(70.0);
            a4.setEligibleCnam(true);

            actRepo.saveAll(List.of(a1, a2, a3, a4));
        }

        if (coverageRepo.count() == 0) {
            InsuranceCoverage c1 = new InsuranceCoverage();
            c1.setPatientIdentifier("PAT-1001");
            c1.setPatientFullName("Youssef Ben Ali");
            c1.setCodeVignette("CNAM-TN-2026-001");
            c1.setRegime("FILIERE_PUBLIQUE");
            c1.setActive(true);
            c1.setTauxRemboursement(80.0);
            c1.setPlafondAnnuel(3000.0);
            c1.setMontantConsomme(450.0);

            InsuranceCoverage c2 = new InsuranceCoverage();
            c2.setPatientIdentifier("PAT-1002");
            c2.setPatientFullName("Amira Trabelsi");
            c2.setCodeVignette("CNAM-TN-2026-002");
            c2.setRegime("MEDECIN_FAMILLE");
            c2.setActive(true);
            c2.setTauxRemboursement(85.0);
            c2.setPlafondAnnuel(4000.0);
            c2.setMontantConsomme(600.0);

            InsuranceCoverage c3 = new InsuranceCoverage();
            c3.setPatientIdentifier("PAT-1003");
            c3.setPatientFullName("Mehdi Gharbi");
            c3.setCodeVignette("CNAM-TN-2026-003");
            c3.setRegime("FILIERE_PRIVEE");
            c3.setActive(true);
            c3.setTauxRemboursement(70.0);
            c3.setPlafondAnnuel(2500.0);
            c3.setMontantConsomme(200.0);

            coverageRepo.saveAll(List.of(c1, c2, c3));
        }

        if (recordRepo.count() == 0) {
            MedicalRecord r1 = new MedicalRecord();
            r1.setPatientIdentifier("PAT-1001");
            r1.setDateConsultation("2026-10-15");
            r1.setDiagnostic("Hypertension artérielle modérée");
            r1.setCodeActe("ACT-CARD-02");
            r1.setLibelleActe("Électrocardiogramme & Suivi Cardiologique");
            r1.setMedecin("Dr. Sami Khelifi");
            r1.setEtablissement("CHU Charles Nicolle Tunis");

            MedicalRecord r2 = new MedicalRecord();
            r2.setPatientIdentifier("PAT-1002");
            r2.setDateConsultation("2026-11-02");
            r2.setDiagnostic("Asthme bronchique léger");
            r2.setCodeActe("ACT-PNEU-03");
            r2.setLibelleActe("Bilan Respiratoire & Oxymétrie");
            r2.setMedecin("Dr. Leila Mansouri");
            r2.setEtablissement("Hôpital Abderrahmen Mami");

            MedicalRecord r3 = new MedicalRecord();
            r3.setPatientIdentifier("PAT-1003");
            r3.setDateConsultation("2026-11-20");
            r3.setDiagnostic("Diabète type 2 - Contrôle trimestriel");
            r3.setCodeActe("ACT-CONS-01");
            r3.setLibelleActe("Consultation Médecine Générale");
            r3.setMedecin("Dr. Sami Khelifi");
            r3.setEtablissement("Clinique Les Oliviers");

            recordRepo.saveAll(List.of(r1, r2, r3));
        }
    }
}
