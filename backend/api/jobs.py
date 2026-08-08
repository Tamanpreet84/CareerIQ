from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, Job, SavedJob, Notification
from backend.auth.security import get_current_user
from backend.ml.recommendation_engine import recommendation_engine

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])

@router.get("")
def search_jobs(
    role: Optional[str] = None,
    location: Optional[str] = None,
    remote: Optional[bool] = None,
    experience: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Job)

    if role:
        query = query.filter(Job.title.ilike(f"%{role}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if remote is not None:
        query = query.filter(Job.is_remote == remote)
    if experience:
        query = query.filter(Job.experience_level.ilike(f"%{experience}%"))
    if search:
        query = query.filter(
            Job.title.ilike(f"%{search}%") |
            Job.company.ilike(f"%{search}%") |
            Job.description.ilike(f"%{search}%")
        )

    jobs = query.limit(50).all()

    # Get user candidate skills for match % computation
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    candidate_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]

    saved_job_ids = set(sj.job_id for sj in db.query(SavedJob.job_id).filter(SavedJob.user_id == current_user.id).all())

    results = []
    for j in jobs:
        req_skills = j.required_skills_json if isinstance(j.required_skills_json, list) else ["Python", "SQL"]
        match_pct = recommendation_engine._calculate_cosine_similarity(candidate_skills, req_skills)

        results.append({
            "id": j.id,
            "title": j.title,
            "company": j.company,
            "location": j.location,
            "is_remote": j.is_remote,
            "job_type": j.job_type,
            "experience_level": j.experience_level,
            "salary_min": j.salary_min,
            "salary_max": j.salary_max,
            "description": j.description,
            "required_skills": req_skills,
            "match_percentage": match_pct,
            "is_saved": j.id in saved_job_ids,
            "created_at": j.created_at
        })

    results.sort(key=lambda x: x["match_percentage"], reverse=True)
    return results

@router.get("/saved")
def get_saved_jobs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved_records = db.query(SavedJob).filter(SavedJob.user_id == current_user.id).all()
    job_ids = [s.job_id for s in saved_records]
    
    jobs = db.query(Job).filter(Job.id.in_(job_ids)).all()
    
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    candidate_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]

    results = []
    for j in jobs:
        req_skills = j.required_skills_json if isinstance(j.required_skills_json, list) else ["Python", "SQL"]
        match_pct = recommendation_engine._calculate_cosine_similarity(candidate_skills, req_skills)
        results.append({
            "id": j.id,
            "title": j.title,
            "company": j.company,
            "location": j.location,
            "is_remote": j.is_remote,
            "salary_min": j.salary_min,
            "salary_max": j.salary_max,
            "required_skills": req_skills,
            "match_percentage": match_pct,
            "is_saved": True
        })
    return results

@router.post("/{job_id}/save")
def save_job(job_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found.")

    existing = db.query(SavedJob).filter(SavedJob.user_id == current_user.id, SavedJob.job_id == job_id).first()
    if existing:
        return {"message": "Job is already saved."}

    saved = SavedJob(user_id=current_user.id, job_id=job_id)
    db.add(saved)
    db.commit()
    return {"message": f"Job '{job.title}' at {job.company} saved to your profile!"}

@router.delete("/{job_id}/save")
def unsave_job(job_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved = db.query(SavedJob).filter(SavedJob.user_id == current_user.id, SavedJob.job_id == job_id).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Saved job record not found.")

    db.delete(saved)
    db.commit()
    return {"message": "Job unsaved successfully."}
