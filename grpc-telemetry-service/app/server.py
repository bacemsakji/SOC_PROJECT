import os
import json
import uuid
import time
import queue
import threading
from datetime import datetime, timezone
from concurrent import futures

import grpc
import httpx
import redis
import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

import telemetry_pb2
import telemetry_pb2_grpc

# Configurable illustrative demo thresholds
HR_MIN = float(os.getenv("THRESHOLD_HR_MIN", "50"))
HR_MAX = float(os.getenv("THRESHOLD_HR_MAX", "120"))
SPO2_MIN = float(os.getenv("THRESHOLD_SPO2_MIN", "92"))
TEMP_MAX = float(os.getenv("THRESHOLD_TEMP_MAX", "39.0"))
SYS_BP_MAX = int(os.getenv("THRESHOLD_SYS_BP_MAX", "160"))

ORCHESTRATOR_URL = os.getenv("ORCHESTRATOR_SERVICE_URL", "http://localhost:8085")
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))

# In-memory fallback + Redis client
try:
    redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True, socket_connect_timeout=2)
    redis_client.ping()
except Exception:
    redis_client = None

telemetry_store: dict[str, list[dict]] = {}
alerts_store: list[dict] = []
alert_subscribers: list[queue.Queue] = []
ws_clients: list[WebSocket] = []


def evaluate_thresholds(req: telemetry_pb2.VitalSignsRequest):
    reasons = []
    severity = "NORMAL"
    if req.heart_rate < HR_MIN or req.heart_rate > HR_MAX:
        reasons.append(f"Fréquence cardiaque anormale ({req.heart_rate:.0f} bpm)")
        severity = "CRITICAL"
    if req.oxygen_saturation < SPO2_MIN:
        reasons.append(f"SpO2 critique ({req.oxygen_saturation:.1f}%)")
        severity = "CRITICAL"
    if req.body_temperature > TEMP_MAX:
        reasons.append(f"Fièvre élevée ({req.body_temperature:.1f}°C)")
        severity = "CRITICAL" if severity == "CRITICAL" else "WARNING"
    if req.systolic_bp > SYS_BP_MAX:
        reasons.append(f"Hypertension sévère ({req.systolic_bp}/{req.diastolic_bp} mmHg)")
        severity = "CRITICAL"
    return severity, "; ".join(reasons)


def trigger_orchestrator_async(alert_dict: dict, vital_dict: dict):
    def _send():
        try:
            payload = {
                "alertId": alert_dict["alert_id"],
                "patientId": alert_dict["patient_id"],
                "deviceId": alert_dict["device_id"],
                "alertType": alert_dict["alert_type"],
                "severity": alert_dict["severity"],
                "message": alert_dict["message"],
                "vitalSigns": vital_dict,
            }
            httpx.post(
                f"{ORCHESTRATOR_URL}/api/workflows/emergency",
                json=payload,
                headers={"Idempotency-Key": alert_dict["alert_id"]},
                timeout=5.0,
            )
        except Exception as e:
            print(f"[gRPC->Orchestrator] Notification failed (will retry or log): {e}")

    threading.Thread(target=_send, daemon=True).start()


def save_telemetry_and_alert(req: telemetry_pb2.VitalSignsRequest):
    ts = req.timestamp or datetime.now(timezone.utc).isoformat()
    vital_dict = {
        "patient_id": req.patient_id,
        "device_id": req.device_id,
        "heart_rate": req.heart_rate,
        "blood_pressure": f"{req.systolic_bp}/{req.diastolic_bp}",
        "systolic_bp": req.systolic_bp,
        "diastolic_bp": req.diastolic_bp,
        "oxygen_saturation": req.oxygen_saturation,
        "body_temperature": req.body_temperature,
        "respiratory_rate": req.respiratory_rate,
        "timestamp": ts,
    }

    telemetry_store.setdefault(req.patient_id, []).append(vital_dict)
    telemetry_store[req.patient_id] = telemetry_store[req.patient_id][-50:]

    if redis_client:
        try:
            redis_client.lpush(f"telemetry:{req.patient_id}", json.dumps(vital_dict))
            redis_client.ltrim(f"telemetry:{req.patient_id}", 0, 49)
        except Exception:
            pass

    severity, reason = evaluate_thresholds(req)
    if severity != "NORMAL":
        alert_dict = {
            "alert_id": f"ALT-{uuid.uuid4().hex[:8].upper()}",
            "patient_id": req.patient_id,
            "device_id": req.device_id,
            "alert_type": "VITAL_SIGNS_ANOMALY",
            "severity": severity,
            "message": reason,
            "timestamp": ts,
        }
        alerts_store.insert(0, alert_dict)
        del alerts_store[50:]

        if redis_client:
            try:
                redis_client.lpush("alerts:recent", json.dumps(alert_dict))
                redis_client.ltrim("alerts:recent", 0, 49)
            except Exception:
                pass

        pb_alert = telemetry_pb2.MedicalAlert(**alert_dict)
        for q in list(alert_subscribers):
            q.put(pb_alert)

        if severity == "CRITICAL":
            trigger_orchestrator_async(alert_dict, vital_dict)

        return True, severity, reason

    return False, "NORMAL", "Mesures normales"


class TelemetryServicer(telemetry_pb2_grpc.TelemetryServiceServicer):
    def SendVitalSigns(self, request, context):
        triggered, severity, msg = save_telemetry_and_alert(request)
        return telemetry_pb2.TelemetryResponse(
            accepted=True, alert_triggered=triggered, alert_severity=severity, alert_message=msg
        )

    def StreamVitalSigns(self, request_iterator, context):
        for req in request_iterator:
            triggered, severity, msg = save_telemetry_and_alert(req)
            yield telemetry_pb2.TelemetryResponse(
                accepted=True, alert_triggered=triggered, alert_severity=severity, alert_message=msg
            )

    def SubscribeToAlerts(self, request, context):
        q = queue.Queue()
        alert_subscribers.append(q)
        try:
            while context.is_active():
                try:
                    alert = q.get(timeout=1.0)
                    yield alert
                except queue.Empty:
                    continue
        finally:
            if q in alert_subscribers:
                alert_subscribers.remove(q)

    def GetPatientTelemetry(self, request, context):
        records = telemetry_store.get(request.patient_id, [])[- (request.limit or 20):]
        pb_records = [
            telemetry_pb2.VitalSignsRequest(
                patient_id=r["patient_id"],
                device_id=r["device_id"],
                heart_rate=r["heart_rate"],
                systolic_bp=r["systolic_bp"],
                diastolic_bp=r["diastolic_bp"],
                oxygen_saturation=r["oxygen_saturation"],
                body_temperature=r["body_temperature"],
                respiratory_rate=r["respiratory_rate"],
                timestamp=r["timestamp"],
            )
            for r in records
        ]
        return telemetry_pb2.TelemetryHistory(patient_id=request.patient_id, records=pb_records)


# FastAPI HTTP/WebSocket Bridge
bridge_app = FastAPI(title="gRPC Telemetry HTTP/WS Bridge", version="1.0.0")
bridge_app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@bridge_app.get("/health")
def health():
    return {"status": "UP", "service": "grpc-telemetry-service", "grpc_port": 50051}


@bridge_app.get("/api/telemetry/recent/{patient_id}")
def get_recent_telemetry(patient_id: str):
    return telemetry_store.get(patient_id, [])


@bridge_app.get("/api/telemetry/alerts")
def get_recent_alerts():
    return alerts_store


@bridge_app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    await websocket.accept()
    ws_clients.append(websocket)
    last_sent_id = alerts_store[0]["alert_id"] if alerts_store else None
    try:
        while True:
            if alerts_store and alerts_store[0]["alert_id"] != last_sent_id:
                last_sent_id = alerts_store[0]["alert_id"]
                await websocket.send_json({"type": "ALERT", "data": alerts_store[0]})
            await websocket.send_json({"type": "HEARTBEAT", "timestamp": datetime.now(timezone.utc).isoformat()})
            import asyncio
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        if websocket in ws_clients:
            ws_clients.remove(websocket)


def serve_grpc():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    telemetry_pb2_grpc.add_TelemetryServiceServicer_to_server(TelemetryServicer(), server)
    server.add_insecure_port("[::]:50051")
    server.start()
    print("[gRPC] TelemetryService listening on port 50051")
    server.wait_for_termination()


if __name__ == "__main__":
    threading.Thread(target=serve_grpc, daemon=True).start()
    uvicorn.run(bridge_app, host="0.0.0.0", port=8084)
