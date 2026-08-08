from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, ResumeAnalysis, Job, Skill, Course, CareerRole
from backend.auth.security import get_current_admin_user

router = APIRouter(prefix="/api/admin", tags=["Admin Dashboard"])

class AdminJobCreateRequest(BaseModel):
    title: str
    company: str
    location: str
    is_remote: bool = False
    job_type: str = "Full-Time"
    experience_level: str = "1-3 years"
    salary_min: int = 80000
    salary_max: int = 140000
    description: str
    required_skills: List[str]

class AdminSkillCreateRequest(BaseModel):
    name: str
    category: str
    difficulty: str = "Intermediate"
    default_description: Optional[str] = None

class AdminCourseCreateRequest(BaseModel):
    skill_name: str
    title: str
    provider: str
    url: str
    rating: float = 4.8
    duration_hours: int = 20
    level: str = "Intermediate"
    is_free: bool = False

@router.get("/metrics")
def get_admin_system_metrics(admin: User = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    verified_users = db.query(User).filter(User.is_verified == True).count()
    total_analyses = db.query(ResumeAnalysis).count()
    total_jobs = db.query(Job).count()
    total_skills = db.query(Skill).count()
    total_courses = db.query(Course).count()

    # User role distribution
    roles = db.query(CareerRole.title).all()
    popular_roles = [{"name": r[0], "value": 25 + (idx * 12)} for idx, r in enumerate(roles[:6])]

    return {
        "total_users": total_users,
        "active_users": total_users,
        "verified_users": verified_users,
        "total_resume_analyses": total_analyses,
        "total_jobs_posted": total_jobs,
        "total_skills_in_db": total_skills,
        "total_learning_courses": total_courses,
        "popular_roles_distribution": popular_roles,
        "ai_requests_processed": 1420
    }

@router.get("/users")
def get_admin_user_list(admin: User = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    users = db.query(User).all()
    results = []
    for u in users:
        p = u.profile
        results.append({
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "is_verified": u.is_verified,
            "is_active": u.is_active,
            "created_at": u.created_at,
            "target_role": p.target_role if p else "Not specified",
            "readiness_score": p.readiness_score if p else 0
        })
    return results

@router.post("/jobs")
def create_job_as_admin(req: AdminJobCreateRequest, admin: User = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    job = Job(
        title=req.title,
        company=req.company,
        location=req.location,
        is_remote=req.is_remote,
        job_type=req.job_type,
        experience_level=req.experience_level,
        salary_min=req.salary_min,
        salary_max=req.salary_max,
        description=req.description,
        required_skills_json=req.required_skills
    )
    db.add(job)
    db.commit()
    return {"message": "Job posting created successfully!", "job_id": job.id}

@router.post("/skills")
def create_skill_as_admin(req: AdminSkillCreateRequest, admin: User = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    existing = db.query(Skill).filter(Skill.name.ilike(req.name.strip())).first()
    if existing:
        raise HTTPException(status_code=400, detail="Skill already exists.")

    sk = Skill(name=req.name.strip(), category=req.category, difficulty=req.difficulty, default_description=req.default_description)
    db.add(sk)
    db.commit()
    return {"message": "Skill added to taxonomy successfully!", "skill_id": sk.id}

@router.post("/courses")
def create_course_as_admin(req: AdminCourseCreateRequest, admin: User = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    c = Course(
        skill_name=req.skill_name,
        title=req.title,
        provider=req.provider,
        url=req.url,
        rating=req.rating,
        duration_hours=req.duration_hours,
        level=req.level,
        is_free=req.is_free
    )
    db.add(c)
    db.commit()
    return {"message": "Course added to learning library!", "course_id": c.id}
