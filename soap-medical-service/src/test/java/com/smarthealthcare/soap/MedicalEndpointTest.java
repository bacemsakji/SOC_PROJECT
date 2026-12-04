package com.smarthealthcare.soap;

import com.smarthealthcare.soap.endpoint.MedicalEndpoint;
import com.smarthealthcare.soap.medical.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class MedicalEndpointTest {

    @Autowired
    private MedicalEndpoint endpoint;

    @Test
    void testVerifierDroitsCNAM_Success() {
        VerifierDroitsCNAMRequest req = new VerifierDroitsCNAMRequest();
        req.setIdentifiantPatient("PAT-1001");
        req.setCodeVignette("CNAM-TN-2026-001");
        req.setCodeActe("ACT-URG-99");
        req.setDatePrestation("2026-12-04");

        VerifierDroitsCNAMResponse res = endpoint.verifierDroitsCNAM(req);
        assertTrue(res.isDroitsOuverts());
        assertEquals(80.0, res.getTauxRemboursement());
    }

    @Test
    void testConsulterHistorique_Success() {
        ConsulterHistoriqueRequest req = new ConsulterHistoriqueRequest();
        req.setIdentifiantPatient("PAT-1001");

        ConsulterHistoriqueResponse res = endpoint.consulterHistorique(req);
        assertEquals("Youssef Ben Ali", res.getNomComplet());
        assertFalse(res.getConsultations().isEmpty());
    }

    @Test
    void testComparerGaranties() {
        ComparerGarantiesRequest req = new ComparerGarantiesRequest();
        req.setCodeActe("ACT-URG-99");
        req.setMontantActe(150.0);
        req.setRegimeA("MEDECIN_FAMILLE");
        req.setRegimeB("FILIERE_PRIVEE");

        ComparerGarantiesResponse res = endpoint.comparerGaranties(req);
        assertEquals("MEDECIN_FAMILLE", res.getMeilleurRegime());
        assertTrue(res.getEconomieEstimee() > 0);
    }
}
