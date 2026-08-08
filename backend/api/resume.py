import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, Resume, ResumeAnalysis, UserSkill, CareerRole, RoleSkill, Notification
from backend.auth.security import get_current_user
from backend.ml.resume_parser import parser_engine
from backend.ml.ats_analyzer import ats_analyzer_engine

router = APIRouter(prefix="/api/resume", tags=["Resume"])

if os.getenv("VERCEL"):
    UPLOAD_DIR = "/tmp/uploads/resumes"
else:
    UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../uploads/resumes"))

try:
    os.makedirs(UPLOAD_DIR, exist_ok=True)
except Exception:
    pass

class ImproveBulletRequest(BaseModel):
    bullet_point: str
    target_role: Optional[str] = "Data Scientist"

class UpdateParsedFieldsRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    degree: Optional[str] = None
    university: Optional[str] = None
    skills: Optional[List[str]] = None

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not (file.filename.lower().endswith(".pdf") or file.filename.lower().endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX file formats are supported.")

    file_bytes = await file.read()
    file_size = len(file_bytes)

    file_path = os.path.join(UPLOAD_DIR, f"user_{current_user.id}_{file.filename}")
    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file_bytes)
    except Exception:
        file_path = f"/tmp/user_{current_user.id}_{file.filename}"
        try:
            with open(file_path, "wb") as buffer:
                buffer.write(file_bytes)
        except Exception:
            pass

    # 1. Text Extraction
    raw_text = parser_engine.extract_text(file_path, file.content_type or "application/pdf")
    if not raw_text or len(raw_text.strip()) < 10:
        raw_text = file_bytes.decode("utf-8", errors="ignore")
    parsed_data = parser_engine.parse_resume(raw_text)

    # 2. Get Target Role Skills for ATS scoring
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    target_role_title = profile.target_role if profile and profile.target_role else "Data Scientist"
    
    target_role = db.query(CareerRole).filter(CareerRole.title == target_role_title).first()
    role_skills = []
    if target_role:
        role_skills = [rs.skill_name for rs in target_role.role_skills]
    if not role_skills:
        role_skills = ["Python", "SQL", "Machine Learning", "Statistics", "Deep Learning", "PyTorch"]

    # 3. Calculate ATS Analysis Scores
    analysis_scores = ats_analyzer_engine.analyze_resume(raw_text, parsed_data, role_skills)

    # Save Resume Record
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume:
        resume = Resume(
            user_id=current_user.id,
            filename=file.filename,
            file_path=file_path,
            file_type=file.content_type or "application/pdf",
            file_size=file_size,
            raw_text=raw_text
        )
        db.add(resume)
        db.flush()
    else:
        resume.filename = file.filename
        resume.file_path = file_path
        resume.file_type = file.content_type or "application/pdf"
        resume.file_size = file_size
        resume.raw_text = raw_text

    # Save Resume Analysis Record
    analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == current_user.id).first()
    if not analysis:
        analysis = ResumeAnalysis(
            resume_id=resume.id,
            user_id=current_user.id,
            overall_score=analysis_scores["overall_score"],
            ats_score=analysis_scores["ats_score"],
            formatting_score=analysis_scores["formatting_score"],
            impact_score=analysis_scores["impact_score"],
            skill_score=analysis_scores["skill_score"],
            experience_score=analysis_scores["experience_score"],
            education_score=analysis_scores["education_score"],
            extracted_json=parsed_data,
            recommendations_json=analysis_scores["recommendations"]
        )
        db.add(analysis)
    else:
        analysis.overall_score = analysis_scores["overall_score"]
        analysis.ats_score = analysis_scores["ats_score"]
        analysis.formatting_score = analysis_scores["formatting_score"]
        analysis.impact_score = analysis_scores["impact_score"]
        analysis.skill_score = analysis_scores["skill_score"]
        analysis.experience_score = analysis_scores["experience_score"]
        analysis.education_score = analysis_scores["education_score"]
        analysis.extracted_json = parsed_data
        analysis.recommendations_json = analysis_scores["recommendations"]

    # Sync parsed skills to user profile
    if profile:
        profile.readiness_score = analysis_scores["overall_score"]
        if parsed_data.get("education") and len(parsed_data["education"]) > 0:
            profile.degree = parsed_data["education"][0][:80]
        
        # Add extracted skills
        existing_skills = [us.skill_name.lower() for us in profile.skills]
        for sk in parsed_data.get("skills", []):
            if sk.lower() not in existing_skills:
                db.add(UserSkill(profile_id=profile.id, skill_name=sk, proficiency="Intermediate", verified=True, source="Resume Parsed"))

    # Add notification
    db.add(Notification(
        user_id=current_user.id,
        title="Resume Upload & Parsing Complete",
        message=f"Your resume '{file.filename}' was analyzed with an ATS score of {analysis_scores['ats_score']}%.",
        type="success"
    ))

    db.commit()

    return {
        "message": "Resume uploaded and parsed successfully!",
        "filename": file.filename,
        "parsed_data": parsed_data,
        "analysis": analysis_scores
    }

@router.get("/analysis")
def get_resume_analysis(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == current_user.id).first()

    if not resume or not analysis:
        # Return realistic default structure if no file uploaded yet
        return {
            "has_resume": False,
            "overall_score": 75,
            "ats_score": 70,
            "formatting_score": 80,
            "impact_score": 65,
            "skill_score": 75,
            "experience_score": 70,
            "education_score": 85,
            "extracted_json": {
                "name": current_user.full_name,
                "email": current_user.email,
                "phone": "+1 (555) 019-2831",
                "skills": ["Python", "SQL", "Statistics", "Power BI"],
                "education": ["BS Computer Science"],
                "experience": [{"title": "Data Analyst Intern", "company": "Tech Solutions", "duration": "6 months"}]
            },
            "recommendations": [
                "Upload your latest PDF/DOCX resume to generate tailored real-time ATS analysis.",
                "Quantify bullet points with metric improvements (e.g. '% increase', '$ revenue generated').",
                "Add target role skills to maximize keyword match score."
            ]
        }

    return {
        "has_resume": True,
        "filename": resume.filename,
        "uploaded_at": resume.created_at,
        "overall_score": analysis.overall_score,
        "ats_score": analysis.ats_score,
        "formatting_score": analysis.formatting_score,
        "impact_score": analysis.impact_score,
        "skill_score": analysis.skill_score,
        "experience_score": analysis.experience_score,
        "education_score": analysis.education_score,
        "extracted_json": analysis.extracted_json,
        "recommendations": analysis.recommendations_json
    }

@router.put("/fields")
def update_parsed_fields(req: UpdateParsedFieldsRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == current_user.id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="No resume analysis record found.")

    extracted = analysis.extracted_json or {}
    if req.name: extracted["name"] = req.name
    if req.email: extracted["email"] = req.email
    if req.phone: extracted["phone"] = req.phone
    if req.degree: extracted["degree"] = req.degree
    if req.university: extracted["university"] = req.university
    if req.skills: extracted["skills"] = req.skills

    analysis.extracted_json = extracted
    db.commit()
    return {"message": "Extracted resume fields updated successfully."}

@router.post("/improve-bullet")
def improve_resume_bullet(req: ImproveBulletRequest, current_user: User = Depends(get_current_user)):
    result = ats_analyzer_engine.improve_bullet_point(req.bullet_point, req.target_role or "Data Scientist")
    return result
