import os
import time
import random
from datetime import datetime, timezone
import grpc
import telemetry_pb2
import telemetry_pb2_grpc

GRPC_HOST = os.getenv("GRPC_SERVICE_HOST", "localhost")
GRPC_PORT = os.getenv("GRPC_SERVICE_PORT", "50051")
INTERVAL_SEC = float(os.getenv("SIMULATOR_INTERVAL_SEC", "3.0"))

PATIENTS = [
    {"patient_id": "PAT-1001", "device_id": "IOT-CARDIO-01"},
    {"patient_id": "PAT-1002", "device_id": "IOT-PNEUMO-02"},
    {"patient_id": "PAT-1003", "device_id": "IOT-MULTI-03"},
]


def generate_measurement(p: dict, force_abnormal: bool = False):
    abnormal = force_abnormal or (random.random() < 0.15)
    if abnormal:
        hr = random.choice([random.uniform(38, 46), random.uniform(128, 155)])
        spo2 = random.uniform(84, 90)
        temp = random.uniform(39.2, 40.4)
        sys_bp = random.randint(165, 190)
        dia_bp = random.randint(95, 115)
    else:
        hr = random.uniform(65, 88)
        spo2 = random.uniform(95, 99)
        temp = random.uniform(36.3, 37.2)
        sys_bp = random.randint(110, 135)
        dia_bp = random.randint(70, 85)

    return telemetry_pb2.VitalSignsRequest(
        patient_id=p["patient_id"],
        device_id=p["device_id"],
        heart_rate=round(hr, 1),
        systolic_bp=sys_bp,
        diastolic_bp=dia_bp,
        oxygen_saturation=round(spo2, 1),
        body_temperature=round(temp, 1),
        respiratory_rate=round(random.uniform(14, 20), 1),
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


def run_simulator():
    target = f"{GRPC_HOST}:{GRPC_PORT}"
    print(f"[IoT Simulator] Connecting to gRPC server at {target}...")
    with grpc.insecure_channel(target) as channel:
        stub = telemetry_pb2_grpc.TelemetryServiceStub(channel)

        def request_generator():
            while True:
                for p in PATIENTS:
                    yield generate_measurement(p)
                time.sleep(INTERVAL_SEC)

        responses = stub.StreamVitalSigns(request_generator())
        for res in responses:
            if res.alert_triggered:
                print(f"[IoT Simulator] ALERT [{res.alert_severity}]: {res.alert_message}")


if __name__ == "__main__":
    while True:
        try:
            run_simulator()
        except Exception as e:
            print(f"[IoT Simulator] Connection error: {e}. Retrying in 5s...")
            time.sleep(5)
