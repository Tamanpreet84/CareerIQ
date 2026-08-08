from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.database.connection import get_db
from backend.database.models import User, Profile, UserSkill, Skill
from backend.auth.security import get_current_user

router = APIRouter(prefix="/api/profile", tags=["Profile"])

class ProfileUpdateRequest(BaseModel):
    degree: Optional[str] = None
    university: Optional[str] = None
    graduation_year: Optional[int] = None
    field_of_study: Optional[str] = None
    experience_level: Optional[str] = None
    target_role: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    remote_preference: Optional[str] = None
    career_goal: Optional[str] = None

class AddSkillRequest(BaseModel):
    skill_name: str
    proficiency: Optional[str] = "Intermediate"

@router.get("")
def get_user_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id, readiness_score=70)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    skills = db.query(UserSkill).filter(UserSkill.profile_id == profile.id).all()
    
    return {
        "user_id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "degree": profile.degree,
        "university": profile.university,
        "graduation_year": profile.graduation_year,
        "field_of_study": profile.field_of_study,
        "experience_level": profile.experience_level or "0-1 years",
        "target_role": profile.target_role or "Data Scientist",
        "country": profile.country,
        "city": profile.city,
        "remote_preference": profile.remote_preference or "Hybrid",
        "career_goal": profile.career_goal or "First job",
        "readiness_score": profile.readiness_score,
        "skills": [{"id": s.id, "name": s.skill_name, "proficiency": s.proficiency, "verified": s.verified, "source": s.source} for s in skills]
    }

@router.put("")
def update_user_profile(req: ProfileUpdateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)

    for field, val in req.dict(exclude_unset=True).items():
        setattr(profile, field, val)

    db.commit()
    return {"message": "Profile updated successfully!"}

@router.post("/skills")
def add_user_skill(req: AddSkillRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.commit()

    # Check duplicate
    existing = db.query(UserSkill).filter(
        UserSkill.profile_id == profile.id,
        UserSkill.skill_name.ilike(req.skill_name.strip())
    ).first()

    if existing:
        return {"message": "Skill already present on your profile."}

    sk_master = db.query(Skill).filter(Skill.name.ilike(req.skill_name.strip())).first()
    
    us = UserSkill(
        profile_id=profile.id,
        skill_id=sk_master.id if sk_master else None,
        skill_name=req.skill_name.strip(),
        proficiency=req.proficiency,
        verified=True,
        source="User Added"
    )
    db.add(us)
    db.commit()
    return {"message": f"Skill '{req.skill_name}' added to profile."}

@router.delete("/skills/{skill_id}")
def delete_user_skill(skill_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    us = db.query(UserSkill).filter(UserSkill.id == skill_id, UserSkill.profile_id == profile.id).first()
    if not us:
        raise HTTPException(status_code=404, detail="Skill not found.")

    db.delete(us)
    db.commit()
    return {"message": "Skill removed successfully."}
