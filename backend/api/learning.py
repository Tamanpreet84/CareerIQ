from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, Course, CareerRole, RoleSkill
from backend.auth.security import get_current_user

router = APIRouter(prefix="/api/learning", tags=["Learning Recommendations"])

@router.get("/recommendations")
def get_learning_recommendations(
    skill: Optional[str] = None,
    level: Optional[str] = None,
    is_free: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Course)

    if skill:
        query = query.filter(Course.skill_name.ilike(f"%{skill}%"))
    if level:
        query = query.filter(Course.level.ilike(f"%{level}%"))
    if is_free is not None:
        query = query.filter(Course.is_free == is_free)

    courses = query.limit(40).all()

    # Get target role skill gap to highlight relevant courses
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    user_skills = set(us.skill_name.lower() for us in profile.skills) if profile and profile.skills else set()

    results = []
    for c in courses:
        is_missing = c.skill_name.lower() not in user_skills
        results.append({
            "id": c.id,
            "title": c.title,
            "provider": c.provider,
            "url": c.url,
            "rating": c.rating,
            "duration_hours": c.duration_hours,
            "level": c.level,
            "is_free": c.is_free,
            "skill_name": c.skill_name,
            "bridges_skill_gap": is_missing
        })

    # Prioritize courses that bridge missing skill gaps
    results.sort(key=lambda x: x["bridges_skill_gap"], reverse=True)
    return results
