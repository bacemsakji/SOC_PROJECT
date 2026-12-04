import os
import json
import uuid
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Optional

import httpx
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from app.database import Base, engine, SessionLocal
from app.models import EmergencyWorkflow, WorkflowExecutionLog

SOAP_URL = os.getenv("SOAP_SERVICE_URL", "http://localhost:8081")
REST_URL = os.getenv("REST_SERVICE_URL", "http://localhost:8082")
GRAPHQL_URL = os.getenv("GRAPHQL_SERVICE_URL", "http://localhost:8083")

app = FastAPI(title="Smart Healthcare Emergency Orchestrator", version="1.0.0")


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


class EmergencyRequest(BaseModel):
    alertId: str
    patientId: str
    deviceId: Optional[str] = "IOT-01"
    alertType: Optional[str] = "VITAL_SIGNS_ANOMALY"
    severity: str = "CRITICAL"
    message: str
    vitalSigns: Optional[dict] = None


def log_step(db, workflow_id: str, step: str, target_service: str, status: str, details: str = ""):
    entry = WorkflowExecutionLog(
        workflow_id=workflow_id,
        step=step,
        target_service=target_service,
        status=status,
        details=details,
        timestamp=datetime.now(timezone.utc),
    )
    db.add(entry)
    db.commit()


def update_status(db, wf: EmergencyWorkflow, status: str):
    wf.status = status
    wf.updated_at = datetime.now(timezone.utc)
    db.commit()


def call_soap_verify_cnam(patient_code: str) -> dict:
    envelope = f"""<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:med="http://smarthealthcare.com/soap/medical">
   <soapenv:Header/>
   <soapenv:Body>
      <med:verifierDroitsCNAMRequest>
         <med:identifiantPatient>{patient_code}</med:identifiantPatient>
         <med:codeVignette>CNAM-TN-2026-001</med:codeVignette>
         <med:codeActe>ACT-URG-99</med:codeActe>
         <med:datePrestation>{datetime.now(timezone.utc).date().isoformat()}</med:datePrestation>
      </med:verifierDroitsCNAMRequest>
   </soapenv:Body>
</soapenv:Envelope>"""
    try:
        res = httpx.post(
            f"{SOAP_URL}/soap",
            content=envelope,
            headers={"Content-Type": "text/xml; charset=utf-8"},
            timeout=5.0,
        )
        root = ET.fromstring(res.text)
        droits = root.findtext(".//{http://smarthealthcare.com/soap/medical}droitsOuverts")
        taux = root.findtext(".//{http://smarthealthcare.com/soap/medical}tauxRemboursement")
        regime = root.findtext(".//{http://smarthealthcare.com/soap/medical}regime")
        return {
            "droitsOuverts": droits == "true",
            "tauxRemboursement": float(taux) if taux else 0.0,
            "regime": regime or "INCONNU",
            "source": "SOAP",
        }
    except Exception as e:
        return {"droitsOuverts": False, "error": str(e), "source": "SOAP_UNAVAILABLE"}


def call_rest_dispatch_emergency(patient_code: str, message: str) -> dict:
    try:
        p_res = httpx.get(f"{REST_URL}/api/patients/code/{patient_code}", timeout=5.0)
        patient = p_res.json() if p_res.status_code == 200 else {"id": 1, "fullName": patient_code, "address": "Domicile"}

        d_res = httpx.get(f"{REST_URL}/api/doctors/available-emergency", timeout=5.0)
        doctors = d_res.json() if d_res.status_code == 200 else []
        doctor = doctors[0] if doctors else {"id": 1, "fullName": "Dr. Sami Khelifi"}

        appt_payload = {
            "patientId": patient.get("id", 1),
            "doctorId": doctor.get("id", 1),
            "appointmentDateTime": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M"),
            "type": "EMERGENCY_HOME",
            "status": "SCHEDULED",
            "reason": f"URGENCE IOT: {message}",
        }
        a_res = httpx.post(f"{REST_URL}/api/appointments", json=appt_payload, timeout=5.0)
        return {
            "patientName": patient.get("fullName"),
            "address": patient.get("address"),
            "emergencyContact": patient.get("emergencyContactPhone"),
            "assignedDoctor": doctor.get("fullName"),
            "appointmentCreated": a_res.status_code in (200, 201),
            "source": "REST",
        }
    except Exception as e:
        return {"assignedDoctor": "Dr. Sami Khelifi (Fallback)", "error": str(e), "source": "REST_UNAVAILABLE"}


def call_graphql_consolidate(patient_numeric_id: int, alert_type: str, severity: str, message: str) -> dict:
    mutation = """
    mutation($pid: Int!, $pidId: ID!, $atype: String!, $sev: String!, $msg: String!) {
      updatePatientRiskLevel(patientId: $pidId, riskLevel: "CRITICAL") {
        id
        riskLevel
      }
      recordAlert(patientId: $pid, alertType: $atype, severity: $sev, message: $msg) {
        id
        status
      }
    }
    """
    variables = {
        "pid": patient_numeric_id,
        "pidId": str(patient_numeric_id),
        "atype": alert_type,
        "sev": severity,
        "msg": message,
    }
    try:
        res = httpx.post(f"{GRAPHQL_URL}/graphql", json={"query": mutation, "variables": variables}, timeout=5.0)
        return {"consolidated": res.status_code == 200, "data": res.json(), "source": "GRAPHQL"}
    except Exception as e:
        return {"consolidated": False, "error": str(e), "source": "GRAPHQL_UNAVAILABLE"}


@app.get("/health")
def health():
    return {"status": "UP", "service": "healthcare-orchestrator"}


@app.post("/api/workflows/emergency", status_code=201)
def trigger_emergency(req: EmergencyRequest, idempotency_key: Optional[str] = Header(default=None)):
    db = SessionLocal()
    try:
        if idempotency_key:
            existing = db.query(EmergencyWorkflow).filter(EmergencyWorkflow.idempotency_key == idempotency_key).first()
            if existing:
                return _serialize_workflow(existing)

        wf_id = f"WF-{uuid.uuid4().hex[:8].upper()}"
        wf = EmergencyWorkflow(
            id=wf_id,
            idempotency_key=idempotency_key,
            patient_id=req.patientId,
            alert_id=req.alertId,
            severity=req.severity,
            message=req.message,
            status="RECEIVED",
        )
        db.add(wf)
        db.commit()
        log_step(db, wf_id, "RECEIVED", "grpc-telemetry-service", "SUCCESS", f"Alerte reçue: {req.message}")

        # Step 2 & 3: SOAP
        update_status(db, wf, "VERIFYING_INSURANCE")
        soap_res = call_soap_verify_cnam(req.patientId)
        wf.soap_result = json.dumps(soap_res)
        log_step(db, wf_id, "VERIFYING_INSURANCE", "soap-medical-service", "SUCCESS" if "error" not in soap_res else "FALLBACK", json.dumps(soap_res))

        # Step 4: REST
        update_status(db, wf, "DISPATCHING_RESPONSE")
        rest_res = call_rest_dispatch_emergency(req.patientId, req.message)
        wf.rest_result = json.dumps(rest_res)
        wf.assigned_doctor = rest_res.get("assignedDoctor", "")
        log_step(db, wf_id, "DISPATCHING_RESPONSE", "rest-patient-service", "SUCCESS" if "error" not in rest_res else "FALLBACK", json.dumps(rest_res))

        # Step 5: GraphQL
        update_status(db, wf, "CONSOLIDATING_DATA")
        numeric_id = 1
        if req.patientId.startswith("PAT-100"):
            try:
                numeric_id = int(req.patientId.replace("PAT-100", ""))
            except ValueError:
                numeric_id = 1
        gql_res = call_graphql_consolidate(numeric_id, req.alertType or "EMERGENCY", req.severity, req.message)
        wf.graphql_result = json.dumps(gql_res)
        log_step(db, wf_id, "CONSOLIDATING_DATA", "graphql-medical-service", "SUCCESS" if gql_res.get("consolidated") else "FALLBACK", json.dumps(gql_res))

        # Step 6: Completed
        update_status(db, wf, "COMPLETED")
        log_step(db, wf_id, "COMPLETED", "healthcare-orchestrator", "SUCCESS", "Workflow d'urgence terminé avec succès.")
        return _serialize_workflow(wf)
    finally:
        db.close()


@app.get("/api/workflows")
def list_workflows():
    db = SessionLocal()
    try:
        rows = db.query(EmergencyWorkflow).order_by(EmergencyWorkflow.created_at.desc()).all()
        return [_serialize_workflow(r) for r in rows]
    finally:
        db.close()


@app.get("/api/workflows/{workflow_id}")
def get_workflow(workflow_id: str):
    db = SessionLocal()
    try:
        wf = db.query(EmergencyWorkflow).filter(EmergencyWorkflow.id == workflow_id).first()
        if not wf:
            raise HTTPException(status_code=404, detail="Workflow not found")
        return _serialize_workflow(wf)
    finally:
        db.close()


@app.get("/api/workflows/{workflow_id}/history")
def get_workflow_history(workflow_id: str):
    db = SessionLocal()
    try:
        logs = (
            db.query(WorkflowExecutionLog)
            .filter(WorkflowExecutionLog.workflow_id == workflow_id)
            .order_by(WorkflowExecutionLog.id.asc())
            .all()
        )
        return [
            {
                "id": l.id,
                "workflowId": l.workflow_id,
                "step": l.step,
                "targetService": l.target_service,
                "status": l.status,
                "details": l.details,
                "timestamp": l.timestamp.isoformat(),
            }
            for l in logs
        ]
    finally:
        db.close()


def _serialize_workflow(wf: EmergencyWorkflow) -> dict:
    return {
        "id": wf.id,
        "idempotencyKey": wf.idempotency_key,
        "patientId": wf.patient_id,
        "alertId": wf.alert_id,
        "severity": wf.severity,
        "message": wf.message,
        "status": wf.status,
        "assignedDoctor": wf.assigned_doctor,
        "soapResult": json.loads(wf.soap_result or "{}"),
        "restResult": json.loads(wf.rest_result or "{}"),
        "graphqlResult": json.loads(wf.graphql_result or "{}"),
        "createdAt": wf.created_at.isoformat() if wf.created_at else None,
        "updatedAt": wf.updated_at.isoformat() if wf.updated_at else None,
    }
