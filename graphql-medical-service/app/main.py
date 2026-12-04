from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter
from app.database import Base, engine, SessionLocal
from app.models import PatientRecord, VitalSignsRecord, MedicalAlertRecord
from app.schema import schema

app = FastAPI(title="Smart Healthcare GraphQL Medical Service", version="1.0.0")
graphql_app = GraphQLRouter(schema)
app.include_router(graphql_app, prefix="/graphql")


def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(PatientRecord).count() == 0:
            p1 = PatientRecord(
                id=1,
                patient_code="PAT-1001",
                full_name="Youssef Ben Ali",
                age=58,
                gender="M",
                department="Cardiologie",
                medical_history="Hypertension artérielle modérée depuis 2022",
                current_treatment="Amlodipine 5mg / jour",
                risk_level="MODERATE",
            )
            p2 = PatientRecord(
                id=2,
                patient_code="PAT-1002",
                full_name="Amira Trabelsi",
                age=42,
                gender="F",
                department="Pneumologie",
                medical_history="Asthme bronchique léger",
                current_treatment="Salbutamol inhalateur au besoin",
                risk_level="LOW",
            )
            p3 = PatientRecord(
                id=3,
                patient_code="PAT-1003",
                full_name="Mehdi Gharbi",
                age=65,
                gender="M",
                department="Cardiologie",
                medical_history="Diabète type 2, antécédent coronarien",
                current_treatment="Metformine 850mg + Aspirine 100mg",
                risk_level="HIGH",
            )
            db.add_all([p1, p2, p3])
            db.commit()

            db.add_all([
                VitalSignsRecord(patient_id=1, heart_rate=78, blood_pressure="135/85", oxygen_saturation=97, body_temperature=36.8, respiratory_rate=16),
                VitalSignsRecord(patient_id=2, heart_rate=72, blood_pressure="118/76", oxygen_saturation=98, body_temperature=36.6, respiratory_rate=15),
                VitalSignsRecord(patient_id=3, heart_rate=96, blood_pressure="150/95", oxygen_saturation=93, body_temperature=37.1, respiratory_rate=19),
            ])
            db.add(
                MedicalAlertRecord(
                    patient_id=3,
                    alert_type="HYPERTENSION",
                    severity="WARNING",
                    message="Tension artérielle élevée détectée (150/95 mmHg)",
                    status="ACTIVE",
                )
            )
            db.commit()
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    seed_data()


@app.get("/health")
def health():
    return {"status": "UP", "service": "graphql-medical-service"}
