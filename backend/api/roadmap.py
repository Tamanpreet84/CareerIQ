from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, Roadmap, RoadmapTask, Notification
from backend.auth.security import get_current_user

router = APIRouter(prefix="/api/roadmap", tags=["Career Roadmap"])

class UpdateTaskRequest(BaseModel):
    is_completed: Optional[bool] = None
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None

class CreateTaskRequest(BaseModel):
    month_number: int
    title: str
    description: str
    category: Optional[str] = "Personal Project"

@router.get("")
def get_user_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = db.query(Roadmap).filter(Roadmap.user_id == current_user.id).first()
    if not roadmap:
        profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
        target_role = profile.target_role if profile and profile.target_role else "Data Scientist"

        roadmap = Roadmap(user_id=current_user.id, target_role=target_role, total_months=6, overall_progress=0)
        db.add(roadmap)
        db.flush()

        # Seed default tasks
        default_tasks = [
            (1, f"Foundations: Core {target_role} Skill Preparation", "Complete basic coursework and establish environment.", "Skill Building"),
            (2, "Advanced Analytics & System Concepts", "Master core theoretical principles and dataset manipulation.", "Skill Building"),
            (3, "Hands-on Portfolio Project Development", "Design and build your first major domain project.", "Projects"),
            (4, "Tooling & Infrastructure Integration", "Incorporate databases, APIs, and cloud services.", "Infrastructure"),
            (5, "ATS Resume Tailoring & Profile Polish", "Optimize resume keywords, LinkedIn profile, and GitHub repo.", "Career Prep"),
            (6, "Targeted Job Applications & Interview Prep", "Submit job applications and complete mock technical interviews.", "Job Search")
        ]
        for m, t, d, c in default_tasks:
            db.add(RoadmapTask(roadmap_id=roadmap.id, month_number=m, title=t, description=d, category=c, is_completed=False))

        db.commit()
        db.refresh(roadmap)

    tasks = db.query(RoadmapTask).filter(RoadmapTask.roadmap_id == roadmap.id).order_by(RoadmapTask.month_number.asc()).all()

    # Recalculate progress
    completed_count = sum(1 for t in tasks if t.is_completed)
    progress_pct = int((completed_count / max(len(tasks), 1)) * 100)
    if roadmap.overall_progress != progress_pct:
        roadmap.overall_progress = progress_pct
        db.commit()

    return {
        "id": roadmap.id,
        "target_role": roadmap.target_role,
        "total_months": roadmap.total_months,
        "overall_progress": progress_pct,
        "tasks": [
            {
                "id": t.id,
                "month_number": t.month_number,
                "title": t.title,
                "description": t.description,
                "category": t.category,
                "is_completed": t.is_completed,
                "updated_at": t.updated_at
            } for t in tasks
        ]
    }

@router.put("/tasks/{task_id}")
def update_roadmap_task(task_id: int, req: UpdateTaskRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = db.query(Roadmap).filter(Roadmap.user_id == current_user.id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")

    task = db.query(RoadmapTask).filter(RoadmapTask.id == task_id, RoadmapTask.roadmap_id == roadmap.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Roadmap task not found.")

    if req.is_completed is not None:
        task.is_completed = req.is_completed
    if req.title is not None:
        task.title = req.title
    if req.description is not None:
        task.description = req.description
    if req.category is not None:
        task.category = req.category

    db.commit()

    # Update overall progress
    all_tasks = db.query(RoadmapTask).filter(RoadmapTask.roadmap_id == roadmap.id).all()
    completed_count = sum(1 for t in all_tasks if t.is_completed)
    progress_pct = int((completed_count / max(len(all_tasks), 1)) * 100)
    roadmap.overall_progress = progress_pct

    if req.is_completed and progress_pct in [25, 50, 75, 100]:
        db.add(Notification(
            user_id=current_user.id,
            title="Roadmap Milestone Reached!",
            message=f"Congratulations! You have completed {progress_pct}% of your Career Roadmap.",
            type="success"
        ))

    db.commit()

    return {
        "message": "Task updated successfully!",
        "task_id": task.id,
        "is_completed": task.is_completed,
        "overall_progress": progress_pct
    }

@router.post("/tasks")
def create_custom_roadmap_task(req: CreateTaskRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = db.query(Roadmap).filter(Roadmap.user_id == current_user.id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")

    task = RoadmapTask(
        roadmap_id=roadmap.id,
        month_number=req.month_number,
        title=req.title,
        description=req.description,
        category=req.category or "Personal Task",
        is_completed=False
    )
    db.add(task)
    db.commit()

    return {"message": "Custom task added to roadmap!", "task_id": task.id}
