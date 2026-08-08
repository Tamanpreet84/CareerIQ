import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

db_url = os.getenv("DATABASE_URL")
if not db_url:
    if os.getenv("VERCEL"):
        db_url = "sqlite:////tmp/careeriq.db"
    else:
        db_url = "sqlite:///./careeriq.db"

DATABASE_URL = db_url

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

try:
    engine = create_engine(DATABASE_URL, connect_args=connect_args)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception:
    DATABASE_URL = "sqlite:///:memory:"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

_tables_created = False

def get_db():
    global _tables_created
    if not _tables_created:
        try:
            Base.metadata.create_all(bind=engine)
        except Exception as e:
            print("Table creation note:", e)
        _tables_created = True
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
