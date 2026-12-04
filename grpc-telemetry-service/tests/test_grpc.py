import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import telemetry_pb2
from app.server import evaluate_thresholds, save_telemetry_and_alert


def test_normal_vitals():
    req = telemetry_pb2.VitalSignsRequest(
        patient_id="PAT-1001",
        device_id="IOT-01",
        heart_rate=75.0,
        systolic_bp=120,
        diastolic_bp=80,
        oxygen_saturation=98.0,
        body_temperature=36.8,
        respiratory_rate=16.0,
    )
    severity, _ = evaluate_thresholds(req)
    assert severity == "NORMAL"


def test_critical_vitals_trigger_alert():
    req = telemetry_pb2.VitalSignsRequest(
        patient_id="PAT-1001",
        device_id="IOT-01",
        heart_rate=148.0,
        systolic_bp=180,
        diastolic_bp=105,
        oxygen_saturation=87.0,
        body_temperature=39.5,
        respiratory_rate=24.0,
    )
    triggered, severity, msg = save_telemetry_and_alert(req)
    assert triggered is True
    assert severity == "CRITICAL"
    assert "Fréquence cardiaque anormale" in msg
