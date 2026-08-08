from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from backend.database.connection import get_db
from backend.database.models import User, Profile, UserSkill, CareerRole
from backend.auth.security import get_current_user
from backend.ml.salary_predictor import salary_predictor

router = APIRouter(prefix="/api/salary", tags=["Salary Intelligence"])

@router.get("/insights")
def get_salary_insights(
    role: Optional[str] = None,
    experience_years: Optional[float] = 2.0,
    location: Optional[str] = "San Francisco, CA",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    target_role = role or (profile.target_role if profile and profile.target_role else "Data Scientist")
    user_location = location or (f"{profile.city}, {profile.country}" if profile and profile.city else "San Francisco, CA")
    
    skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL", "Machine Learning"]

    prediction = salary_predictor.predict_salary(experience_years, target_role, user_location, skills)

    # Historical experience trend chart points
    exp_points = [0, 1, 2, 3, 5, 8]
    salary_by_experience = []
    for exp in exp_points:
        pred = salary_predictor.predict_salary(exp, target_role, user_location, skills)
        salary_by_experience.append({"experience_years": f"{exp} yrs", "median_salary": pred["salary_median"]})

    # Location comparison chart points
    locations_list = ["San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA", "Remote (US)"]
    salary_by_location = []
    for loc in locations_list:
        pred = salary_predictor.predict_salary(experience_years, target_role, loc, skills)
        salary_by_location.append({"location": loc.split(",")[0], "median_salary": pred["salary_median"]})

    return {
        "prediction": prediction,
        "salary_by_experience": salary_by_experience,
        "salary_by_location": salary_by_location,
        "disclaimer": "ALL SALARY FIGURES ARE STATISTICAL ESTIMATES BASED ON AGGREGATED MARKET DATA AND ML REGRESSION MODELING. ACTUAL OFFERS MAY VARY BY COMPANY AND SPECIFIC CANDIDATE NEGOTIATION."
    }
