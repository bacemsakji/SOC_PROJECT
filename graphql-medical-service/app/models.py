from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from datetime import datetime, timezone
from app.database import Base


class PatientRecord(Base):
    __tablename__ = "gql_patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_code = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    department = Column(String, nullable=False)
    medical_history = Column(Text, default="")
    current_treatment = Column(Text, default="")
    risk_level = Column(String, default="LOW")  # LOW, MODERATE, HIGH, CRITICAL


class VitalSignsRecord(Base):
    __tablename__ = "gql_vital_signs"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, index=True, nullable=False)
    heart_rate = Column(Float, nullable=False)
    blood_pressure = Column(String, nullable=False)
    oxygen_saturation = Column(Float, nullable=False)
    body_temperature = Column(Float, nullable=False)
    respiratory_rate = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class MedicalAlertRecord(Base):
    __tablename__ = "gql_medical_alerts"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, index=True, nullable=False)
    alert_type = Column(String, nullable=False)
    severity = Column(String, nullable=False)  # INFO, WARNING, CRITICAL
    message = Column(Text, nullable=False)
    status = Column(String, default="ACTIVE")  # ACTIVE, ACKNOWLEDGED, RESOLVED
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
