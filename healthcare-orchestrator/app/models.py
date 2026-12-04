from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
from app.database import Base


class EmergencyWorkflow(Base):
    __tablename__ = "emergency_workflows"

    id = Column(String, primary_key=True, index=True)
    idempotency_key = Column(String, unique=True, index=True, nullable=True)
    patient_id = Column(String, nullable=False)
    alert_id = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String, default="RECEIVED")
    soap_result = Column(Text, default="{}")
    rest_result = Column(Text, default="{}")
    graphql_result = Column(Text, default="{}")
    assigned_doctor = Column(String, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class WorkflowExecutionLog(Base):
    __tablename__ = "workflow_execution_logs"

    id = Column(Integer, primary_key=True, index=True)
    workflow_id = Column(String, index=True, nullable=False)
    step = Column(String, nullable=False)
    target_service = Column(String, nullable=False)
    status = Column(String, nullable=False)
    details = Column(Text, default="")
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
