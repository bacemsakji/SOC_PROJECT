import os
os.environ["GRAPHQL_DATABASE_URL"] = "sqlite:///./test_graphql.db"

from fastapi.testclient import TestClient
from app.main import app, seed_data

seed_data()
client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "UP"


def test_medical_dashboard_query():
    query = """
    query {
      medicalDashboard(patientId: "1") {
        patient {
          id
          fullName
          riskLevel
        }
        vitalSigns {
          heartRate
          oxygenSaturation
        }
        recentAlerts {
          severity
          message
        }
        currentTreatment
      }
    }
    """
    res = client.post("/graphql", json={"query": query})
    assert res.status_code == 200
    data = res.json()["data"]["medicalDashboard"]
    assert data["patient"]["fullName"] == "Youssef Ben Ali"
    assert data["vitalSigns"]["heartRate"] == 78.0


def test_update_risk_level_mutation():
    mutation = """
    mutation {
      updatePatientRiskLevel(patientId: "1", riskLevel: "CRITICAL") {
        id
        riskLevel
      }
    }
    """
    res = client.post("/graphql", json={"query": mutation})
    assert res.status_code == 200
    assert res.json()["data"]["updatePatientRiskLevel"]["riskLevel"] == "CRITICAL"
