import os
os.environ["ORCHESTRATOR_DATABASE_URL"] = "sqlite:///./test_orchestrator.db"

from fastapi.testclient import TestClient
from app.main import app, on_startup

on_startup()
client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "UP"


def test_emergency_workflow_and_idempotency():
    payload = {
        "alertId": "ALT-TEST-01",
        "patientId": "PAT-1001",
        "severity": "CRITICAL",
        "message": "Fréquence cardiaque critique (150 bpm)",
    }
    headers = {"Idempotency-Key": "idem-test-001"}
    res1 = client.post("/api/workflows/emergency", json=payload, headers=headers)
    assert res1.status_code == 201
    wf_id = res1.json()["id"]
    assert res1.json()["status"] == "COMPLETED"

    # Idempotent replay returns same workflow ID
    res2 = client.post("/api/workflows/emergency", json=payload, headers=headers)
    assert res2.status_code == 201
    assert res2.json()["id"] == wf_id

    # History endpoint
    hist = client.get(f"/api/workflows/{wf_id}/history")
    assert hist.status_code == 200
    assert len(hist.json()) >= 4
