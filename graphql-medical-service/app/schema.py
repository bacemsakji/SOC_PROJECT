import strawberry
from typing import List, Optional
from datetime import datetime, timezone
from app.database import SessionLocal
from app.models import PatientRecord, VitalSignsRecord, MedicalAlertRecord


@strawberry.type
class VitalSigns:
    heart_rate: float
    blood_pressure: str
    oxygen_saturation: float
    body_temperature: float
    respiratory_rate: float
    timestamp: str


@strawberry.type
class MedicalAlert:
    id: strawberry.ID
    patient_id: int
    type: str
    severity: str
    message: str
    timestamp: str
    status: str


@strawberry.type
class Patient:
    id: strawberry.ID
    patient_code: str
    full_name: str
    age: int
    gender: str
    department: str
    medical_history: str
    current_treatment: str
    risk_level: str

    @strawberry.field
    def vital_signs(self) -> List[VitalSigns]:
        db = SessionLocal()
        try:
            rows = (
                db.query(VitalSignsRecord)
                .filter(VitalSignsRecord.patient_id == int(self.id))
                .order_by(VitalSignsRecord.timestamp.desc())
                .limit(10)
                .all()
            )
            return [
                VitalSigns(
                    heart_rate=r.heart_rate,
                    blood_pressure=r.blood_pressure,
                    oxygen_saturation=r.oxygen_saturation,
                    body_temperature=r.body_temperature,
                    respiratory_rate=r.respiratory_rate,
                    timestamp=r.timestamp.isoformat(),
                )
                for r in rows
            ]
        finally:
            db.close()

    @strawberry.field
    def recent_alerts(self) -> List[MedicalAlert]:
        db = SessionLocal()
        try:
            rows = (
                db.query(MedicalAlertRecord)
                .filter(MedicalAlertRecord.patient_id == int(self.id))
                .order_by(MedicalAlertRecord.timestamp.desc())
                .limit(10)
                .all()
            )
            return [_to_alert(r) for r in rows]
        finally:
            db.close()


@strawberry.type
class MedicalDashboard:
    patient: Optional[Patient]
    vital_signs: Optional[VitalSigns]
    recent_alerts: List[MedicalAlert]
    current_treatment: str


@strawberry.type
class DepartmentStat:
    department: str
    total_patients: int
    critical_patients: int


def _to_patient(p: PatientRecord) -> Patient:
    return Patient(
        id=strawberry.ID(str(p.id)),
        patient_code=p.patient_code,
        full_name=p.full_name,
        age=p.age,
        gender=p.gender,
        department=p.department,
        medical_history=p.medical_history,
        current_treatment=p.current_treatment,
        risk_level=p.risk_level,
    )


def _to_alert(a: MedicalAlertRecord) -> MedicalAlert:
    return MedicalAlert(
        id=strawberry.ID(str(a.id)),
        patient_id=a.patient_id,
        type=a.alert_type,
        severity=a.severity,
        message=a.message,
        timestamp=a.timestamp.isoformat(),
        status=a.status,
    )


@strawberry.type
class Query:
    @strawberry.field
    def patient(self, id: strawberry.ID) -> Optional[Patient]:
        db = SessionLocal()
        try:
            p = db.query(PatientRecord).filter(PatientRecord.id == int(id)).first()
            return _to_patient(p) if p else None
        finally:
            db.close()

    @strawberry.field
    def patients(
        self,
        department: Optional[str] = None,
        risk_level: Optional[str] = None,
        limit: int = 20,
        offset: int = 0,
    ) -> List[Patient]:
        db = SessionLocal()
        try:
            q = db.query(PatientRecord)
            if department:
                q = q.filter(PatientRecord.department == department)
            if risk_level:
                q = q.filter(PatientRecord.risk_level == risk_level)
            rows = q.offset(offset).limit(limit).all()
            return [_to_patient(r) for r in rows]
        finally:
            db.close()

    @strawberry.field
    def medical_dashboard(self, patient_id: strawberry.ID) -> MedicalDashboard:
        db = SessionLocal()
        try:
            p = db.query(PatientRecord).filter(PatientRecord.id == int(patient_id)).first()
            if not p:
                return MedicalDashboard(patient=None, vital_signs=None, recent_alerts=[], current_treatment="")
            v = (
                db.query(VitalSignsRecord)
                .filter(VitalSignsRecord.patient_id == p.id)
                .order_by(VitalSignsRecord.timestamp.desc())
                .first()
            )
            alerts = (
                db.query(MedicalAlertRecord)
                .filter(MedicalAlertRecord.patient_id == p.id)
                .order_by(MedicalAlertRecord.timestamp.desc())
                .limit(5)
                .all()
            )
            vs = (
                VitalSigns(
                    heart_rate=v.heart_rate,
                    blood_pressure=v.blood_pressure,
                    oxygen_saturation=v.oxygen_saturation,
                    body_temperature=v.body_temperature,
                    respiratory_rate=v.respiratory_rate,
                    timestamp=v.timestamp.isoformat(),
                )
                if v
                else None
            )
            return MedicalDashboard(
                patient=_to_patient(p),
                vital_signs=vs,
                recent_alerts=[_to_alert(a) for a in alerts],
                current_treatment=p.current_treatment,
            )
        finally:
            db.close()

    @strawberry.field
    def critical_patients(self) -> List[Patient]:
        db = SessionLocal()
        try:
            rows = db.query(PatientRecord).filter(PatientRecord.risk_level.in_(["HIGH", "CRITICAL"])).all()
            return [_to_patient(r) for r in rows]
        finally:
            db.close()

    @strawberry.field
    def recent_alerts(self, limit: int = 20) -> List[MedicalAlert]:
        db = SessionLocal()
        try:
            rows = db.query(MedicalAlertRecord).order_by(MedicalAlertRecord.timestamp.desc()).limit(limit).all()
            return [_to_alert(r) for r in rows]
        finally:
            db.close()

    @strawberry.field
    def department_statistics(self) -> List[DepartmentStat]:
        db = SessionLocal()
        try:
            patients = db.query(PatientRecord).all()
            stats = {}
            for p in patients:
                d = stats.setdefault(p.department, {"total": 0, "critical": 0})
                d["total"] += 1
                if p.risk_level in ("HIGH", "CRITICAL"):
                    d["critical"] += 1
            return [
                DepartmentStat(department=k, total_patients=v["total"], critical_patients=v["critical"])
                for k, v in stats.items()
            ]
        finally:
            db.close()

    @strawberry.field
    def patient_medical_history(self, patient_id: strawberry.ID) -> str:
        db = SessionLocal()
        try:
            p = db.query(PatientRecord).filter(PatientRecord.id == int(patient_id)).first()
            return p.medical_history if p else ""
        finally:
            db.close()


@strawberry.type
class Mutation:
    @strawberry.mutation
    def update_patient_risk_level(self, patient_id: strawberry.ID, risk_level: str) -> Optional[Patient]:
        db = SessionLocal()
        try:
            p = db.query(PatientRecord).filter(PatientRecord.id == int(patient_id)).first()
            if not p:
                return None
            p.risk_level = risk_level.upper()
            db.commit()
            db.refresh(p)
            return _to_patient(p)
        finally:
            db.close()

    @strawberry.mutation
    def acknowledge_alert(self, alert_id: strawberry.ID) -> Optional[MedicalAlert]:
        db = SessionLocal()
        try:
            a = db.query(MedicalAlertRecord).filter(MedicalAlertRecord.id == int(alert_id)).first()
            if not a:
                return None
            a.status = "ACKNOWLEDGED"
            db.commit()
            db.refresh(a)
            return _to_alert(a)
        finally:
            db.close()

    @strawberry.mutation
    def update_treatment(self, patient_id: strawberry.ID, treatment: str) -> Optional[Patient]:
        db = SessionLocal()
        try:
            p = db.query(PatientRecord).filter(PatientRecord.id == int(patient_id)).first()
            if not p:
                return None
            p.current_treatment = treatment
            db.commit()
            db.refresh(p)
            return _to_patient(p)
        finally:
            db.close()

    @strawberry.mutation
    def record_alert(self, patient_id: int, alert_type: str, severity: str, message: str) -> MedicalAlert:
        db = SessionLocal()
        try:
            a = MedicalAlertRecord(
                patient_id=patient_id,
                alert_type=alert_type,
                severity=severity,
                message=message,
                status="ACTIVE",
                timestamp=datetime.now(timezone.utc),
            )
            db.add(a)
            db.commit()
            db.refresh(a)
            return _to_alert(a)
        finally:
            db.close()


schema = strawberry.Schema(query=Query, mutation=Mutation)
