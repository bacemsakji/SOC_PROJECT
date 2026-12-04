package com.smarthealthcare.soap.endpoint;

import com.smarthealthcare.soap.entity.CareSheet;
import com.smarthealthcare.soap.entity.InsuranceCoverage;
import com.smarthealthcare.soap.entity.MedicalAct;
import com.smarthealthcare.soap.entity.MedicalRecord;
import com.smarthealthcare.soap.exception.MedicalSoapFaultException;
import com.smarthealthcare.soap.medical.*;
import com.smarthealthcare.soap.repository.CareSheetRepository;
import com.smarthealthcare.soap.repository.InsuranceCoverageRepository;
import com.smarthealthcare.soap.repository.MedicalActRepository;
import com.smarthealthcare.soap.repository.MedicalRecordRepository;
import org.springframework.ws.server.endpoint.annotation.Endpoint;
import org.springframework.ws.server.endpoint.annotation.PayloadRoot;
import org.springframework.ws.server.endpoint.annotation.RequestPayload;
import org.springframework.ws.server.endpoint.annotation.ResponsePayload;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Endpoint
public class MedicalEndpoint {

    private static final String NAMESPACE_URI = "http://smarthealthcare.com/soap/medical";
    private static final String SIMULATION_WARNING = "SIMULATION PÉDAGOGIQUE : Règles CNAM simulées, non officielles.";

    private final InsuranceCoverageRepository coverageRepo;
    private final MedicalActRepository actRepo;
    private final MedicalRecordRepository recordRepo;
    private final CareSheetRepository careSheetRepo;

    public MedicalEndpoint(InsuranceCoverageRepository coverageRepo,
                           MedicalActRepository actRepo,
                           MedicalRecordRepository recordRepo,
                           CareSheetRepository careSheetRepo) {
        this.coverageRepo = coverageRepo;
        this.actRepo = actRepo;
        this.recordRepo = recordRepo;
        this.careSheetRepo = careSheetRepo;
    }

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "verifierDroitsCNAMRequest")
    @ResponsePayload
    public VerifierDroitsCNAMResponse verifierDroitsCNAM(@RequestPayload VerifierDroitsCNAMRequest request) {
        InsuranceCoverage coverage = coverageRepo.findByPatientIdentifier(request.getIdentifiantPatient())
                .orElseThrow(() -> new MedicalSoapFaultException("Patient introuvable dans le registre CNAM simulé: " + request.getIdentifiantPatient()));

        MedicalAct act = actRepo.findByCodeActe(request.getCodeActe())
                .orElseThrow(() -> new MedicalSoapFaultException("Code acte médical inconnu: " + request.getCodeActe()));

        VerifierDroitsCNAMResponse response = new VerifierDroitsCNAMResponse();
        response.setRegime(coverage.getRegime());
        response.setAvertissementSimulation(SIMULATION_WARNING);

        if (!coverage.isActive()) {
            response.setDroitsOuverts(false);
            response.setTauxRemboursement(0.0);
            response.setPlafondCouverture(coverage.getPlafondAnnuel());
            response.setMontantRestant(0.0);
            response.setMotifRefus("Droits suspendus ou expirés");
            return response;
        }

        if (!coverage.getCodeVignette().equalsIgnoreCase(request.getCodeVignette())) {
            response.setDroitsOuverts(false);
            response.setTauxRemboursement(0.0);
            response.setPlafondCouverture(coverage.getPlafondAnnuel());
            response.setMontantRestant(Math.max(0.0, coverage.getPlafondAnnuel() - coverage.getMontantConsomme()));
            response.setMotifRefus("Code vignette invalide");
            return response;
        }

        double restant = Math.max(0.0, coverage.getPlafondAnnuel() - coverage.getMontantConsomme());
        if (!act.isEligibleCnam() || restant <= 0) {
            response.setDroitsOuverts(false);
            response.setTauxRemboursement(0.0);
            response.setPlafondCouverture(coverage.getPlafondAnnuel());
            response.setMontantRestant(restant);
            response.setMotifRefus(restant <= 0 ? "Plafond annuel atteint" : "Acte non éligible");
            return response;
        }

        response.setDroitsOuverts(true);
        response.setTauxRemboursement(coverage.getTauxRemboursement());
        response.setPlafondCouverture(coverage.getPlafondAnnuel());
        response.setMontantRestant(restant);
        response.setMotifRefus("");
        return response;
    }

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "emettreFeuilleDeSoinsRequest")
    @ResponsePayload
    public EmettreFeuilleDeSoinsResponse emettreFeuilleDeSoins(@RequestPayload EmettreFeuilleDeSoinsRequest request) {
        if (request.getMontant() <= 0) {
            throw new MedicalSoapFaultException("Le montant de la prestation doit être positif.");
        }

        InsuranceCoverage coverage = coverageRepo.findByPatientIdentifier(request.getPatientId())
                .orElseThrow(() -> new MedicalSoapFaultException("Patient introuvable: " + request.getPatientId()));

        double taux = coverage.isActive() ? coverage.getTauxRemboursement() / 100.0 : 0.0;
        double remboursable = Math.round(request.getMontant() * taux * 100.0) / 100.0;

        CareSheet sheet = new CareSheet();
        sheet.setNumeroFeuille("FS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        sheet.setPatientId(request.getPatientId());
        sheet.setDoctorId(request.getDoctorId());
        sheet.setCodeActe(request.getCodeActe());
        sheet.setMontant(request.getMontant());
        sheet.setMontantRemboursable(remboursable);
        sheet.setDatePrestation(request.getDatePrestation());
        sheet.setDateEmission(LocalDate.now().toString());
        sheet.setStatut(coverage.isActive() ? "VALIDEE" : "EN_ATTENTE_DROITS");
        careSheetRepo.save(sheet);

        if (coverage.isActive()) {
            coverage.setMontantConsomme(coverage.getMontantConsomme() + remboursable);
            coverageRepo.save(coverage);
        }

        EmettreFeuilleDeSoinsResponse response = new EmettreFeuilleDeSoinsResponse();
        response.setNumeroFeuille(sheet.getNumeroFeuille());
        response.setDateEmission(sheet.getDateEmission());
        response.setStatut(sheet.getStatut());
        response.setMontantRemboursable(remboursable);
        response.setAvertissementSimulation(SIMULATION_WARNING);
        return response;
    }

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "consulterHistoriqueRequest")
    @ResponsePayload
    public ConsulterHistoriqueResponse consulterHistorique(@RequestPayload ConsulterHistoriqueRequest request) {
        InsuranceCoverage coverage = coverageRepo.findByPatientIdentifier(request.getIdentifiantPatient())
                .orElseThrow(() -> new MedicalSoapFaultException("Dossier médical introuvable pour: " + request.getIdentifiantPatient()));

        List<MedicalRecord> records = recordRepo.findByPatientIdentifier(request.getIdentifiantPatient());

        ConsulterHistoriqueResponse response = new ConsulterHistoriqueResponse();
        response.setIdentifiantPatient(coverage.getPatientIdentifier());
        response.setNomComplet(coverage.getPatientFullName());

        for (MedicalRecord rec : records) {
            ConsultationCertifiee c = new ConsultationCertifiee();
            c.setId(rec.getId());
            c.setDateConsultation(rec.getDateConsultation());
            c.setDiagnostic(rec.getDiagnostic());
            c.setCodeActe(rec.getCodeActe());
            c.setLibelleActe(rec.getLibelleActe());
            c.setMedecin(rec.getMedecin());
            c.setEtablissement(rec.getEtablissement());
            response.getConsultations().add(c);
        }
        return response;
    }

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "comparerGarantiesRequest")
    @ResponsePayload
    public ComparerGarantiesResponse comparerGaranties(@RequestPayload ComparerGarantiesRequest request) {
        ScenarioCouverture sA = buildScenario(request.getRegimeA(), request.getMontantActe());
        ScenarioCouverture sB = buildScenario(request.getRegimeB(), request.getMontantActe());

        ComparerGarantiesResponse response = new ComparerGarantiesResponse();
        response.setScenarioA(sA);
        response.setScenarioB(sB);
        if (sA.getMontantRembourse() >= sB.getMontantRembourse()) {
            response.setMeilleurRegime(sA.getRegime());
            response.setEconomieEstimee(Math.round((sA.getMontantRembourse() - sB.getMontantRembourse()) * 100.0) / 100.0);
        } else {
            response.setMeilleurRegime(sB.getRegime());
            response.setEconomieEstimee(Math.round((sB.getMontantRembourse() - sA.getMontantRembourse()) * 100.0) / 100.0);
        }
        response.setAvertissementSimulation(SIMULATION_WARNING);
        return response;
    }

    private ScenarioCouverture buildScenario(String regime, double montant) {
        double taux = switch (regime.toUpperCase()) {
            case "MEDECIN_FAMILLE" -> 85.0;
            case "FILIERE_PUBLIQUE" -> 80.0;
            case "FILIERE_PRIVEE" -> 70.0;
            default -> 60.0;
        };
        double rembourse = Math.round(montant * (taux / 100.0) * 100.0) / 100.0;
        ScenarioCouverture s = new ScenarioCouverture();
        s.setRegime(regime);
        s.setTauxRemboursement(taux);
        s.setMontantRembourse(rembourse);
        s.setResteACharge(Math.round((montant - rembourse) * 100.0) / 100.0);
        return s;
    }
}
