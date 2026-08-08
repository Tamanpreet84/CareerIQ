import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.database.connection import SessionLocal
from backend.database.models import User, Profile, CareerRole
from backend.ml.recommendation_engine import recommendation_engine
from backend.ml.salary_predictor import salary_predictor
from backend.ml.ats_analyzer import ats_analyzer_engine

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

import uuid

def test_register_and_email_verification():
    # Register test user with unique email
    unique_email = f"test.candidate.{uuid.uuid4().hex[:6]}@example.com"
    reg_payload = {
        "full_name": "Test Candidate",
        "email": unique_email,
        "password": "TestPassword123!"
    }
    response = client.post("/api/auth/register", json=reg_payload)
    assert response.status_code == 200
    data = response.json()
    token = data.get("dev_verification_token")
    assert token is not None

    # Verify Email Token
    verify_res = client.post("/api/auth/verify-email", json={"token": token})
    assert verify_res.status_code == 200
    assert "successfully verified" in verify_res.json()["message"]

def test_login_user():
    login_payload = {
        "email": "alex.morgan@example.com",
        "password": "Password123!"
    }
    response = client.post("/api/auth/login", json=login_payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "alex.morgan@example.com"

def test_cosine_recommendation_engine():
    cand_skills = ["Python", "SQL", "Machine Learning", "Statistics"]
    role_skills = ["Python", "SQL", "Machine Learning", "PyTorch", "Docker"]
    pct = recommendation_engine._calculate_cosine_similarity(cand_skills, role_skills)
    assert pct >= 60

def test_salary_predictor_estimate():
    pred = salary_predictor.predict_salary(2.0, "Data Scientist", "San Francisco, CA", ["Python", "SQL", "PyTorch"])
    assert pred["is_estimate"] is True
    assert "STATISTICAL ESTIMATE" in pred["disclaimer_label"]
    assert pred["salary_median"] >= 90000

def test_ats_bullet_enhancer():
    weak = "Worked on machine learning project."
    res = ats_analyzer_engine.improve_bullet_point(weak, "Data Scientist")
    assert "improved" in res
    assert len(res["improved"]) > len(weak)
