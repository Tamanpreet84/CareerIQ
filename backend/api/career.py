from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database.connection import get_db
from backend.database.models import User, Profile, CareerRole, RoleSkill, UserSkill, Course
from backend.auth.security import get_current_user
from backend.ml.recommendation_engine import recommendation_engine

router = APIRouter(prefix="/api/career", tags=["Career Matching & Skill Gaps"])

@router.get("/roles")
def get_career_matches(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    candidate_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]

    roles = db.query(CareerRole).all()
    roles_dict_list = []
    for r in roles:
        r_skills = [{"skill_name": rs.skill_name, "importance_level": rs.importance_level} for rs in r.role_skills]
        roles_dict_list.append({
            "id": r.id,
            "title": r.title,
            "category": r.category,
            "avg_salary_median": r.avg_salary_median,
            "demand_level": r.demand_level,
            "growth_rate": r.growth_rate,
            "experience_required": r.experience_required,
            "description": r.description,
            "role_skills": r_skills
        })

    matches = recommendation_engine.match_user_to_roles(candidate_skills, profile.experience_level if profile else "0-1 years", roles_dict_list)
    return matches

@router.get("/roles/{role_id}")
def get_role_details(role_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    role = db.query(CareerRole).filter(CareerRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Career role not found.")

    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    candidate_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]

    role_required = [{"skill_name": rs.skill_name, "importance_level": rs.importance_level} for rs in role.role_skills]
    skill_gap_analysis = recommendation_engine.analyze_skill_gap(candidate_skills, role.title, role_required)

    # Fetch courses for missing skills
    missing_skill_names = [item["skill_name"] for item in skill_gap_analysis["critical_gaps"] + skill_gap_analysis["important_gaps"]]
    recommended_courses = db.query(Course).filter(Course.skill_name.in_(missing_skill_names)).limit(6).all()

    return {
        "id": role.id,
        "title": role.title,
        "category": role.category,
        "avg_salary_min": role.avg_salary_min,
        "avg_salary_max": role.avg_salary_max,
        "avg_salary_median": role.avg_salary_median,
        "experience_required": role.experience_required,
        "growth_rate": role.growth_rate,
        "demand_level": role.demand_level,
        "description": role.description,
        "required_skills": role_required,
        "skill_gap_analysis": skill_gap_analysis,
        "recommended_courses": [
            {
                "id": c.id,
                "title": c.title,
                "provider": c.provider,
                "url": c.url,
                "rating": c.rating,
                "skill_name": c.skill_name,
                "is_free": c.is_free
            } for c in recommended_courses
        ]
    }

@router.get("/skill-gaps")
def get_user_skill_gaps(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    target_role_title = profile.target_role if profile and profile.target_role else "Data Scientist"

    role = db.query(CareerRole).filter(CareerRole.title == target_role_title).first()
    if not role:
        role = db.query(CareerRole).first()

    candidate_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]
    role_required = [{"skill_name": rs.skill_name, "importance_level": rs.importance_level} for rs in role.role_skills] if role else []

    skill_gap_analysis = recommendation_engine.analyze_skill_gap(candidate_skills, role.title if role else "Target Role", role_required)
    return skill_gap_analysis
