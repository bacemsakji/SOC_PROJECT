import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DB_HOST = os.getenv("ORCHESTRATOR_DB_HOST", "localhost")
DB_PORT = os.getenv("ORCHESTRATOR_DB_PORT", "5432")
DB_NAME = os.getenv("ORCHESTRATOR_DB_NAME", "orchestrator_db")
DB_USER = os.getenv("POSTGRES_USER", "healthcare")
DB_PASS = os.getenv("POSTGRES_PASSWORD", "healthcare_pass")

DATABASE_URL = os.getenv(
    "ORCHESTRATOR_DATABASE_URL",
    f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
