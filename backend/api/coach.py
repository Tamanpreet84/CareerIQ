from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.database.connection import get_db
from backend.database.models import User, Profile, Conversation, Message, CareerRole, RoleSkill
from backend.auth.security import get_current_user
from backend.ai.coach_service import ai_coach_service
from backend.ml.recommendation_engine import recommendation_engine

router = APIRouter(prefix="/api/coach", tags=["AI Career Coach"])

class CreateConversationRequest(BaseModel):
    title: Optional[str] = "Career Guidance Session"

class SendMessageRequest(BaseModel):
    conversation_id: int
    content: str

@router.get("/conversations")
def get_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    convs = db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(Conversation.updated_at.desc()).all()
    if not convs:
        c = Conversation(user_id=current_user.id, title="Welcome & Career Strategy")
        db.add(c)
        db.flush()
        m = Message(conversation_id=c.id, sender="assistant", content="Hello! I am your AI Career Intelligence Coach. Ask me anything about your resume, skill gaps, or career strategy!")
        db.add(m)
        db.commit()
        convs = [c]

    results = []
    for c in convs:
        msg_count = len(c.messages)
        results.append({
            "id": c.id,
            "title": c.title,
            "message_count": msg_count,
            "created_at": c.created_at,
            "updated_at": c.updated_at
        })
    return results

@router.get("/conversations/{conv_id}")
def get_conversation_detail(conv_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    msgs = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.created_at.asc()).all()
    return {
        "id": conv.id,
        "title": conv.title,
        "messages": [{"id": m.id, "sender": m.sender, "content": m.content, "created_at": m.created_at} for m in msgs]
    }

@router.post("/conversations")
def create_conversation(req: CreateConversationRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    c = Conversation(user_id=current_user.id, title=req.title or "New Career Chat")
    db.add(c)
    db.flush()
    m = Message(conversation_id=c.id, sender="assistant", content="Hello! How can I assist with your career goals today?")
    db.add(m)
    db.commit()
    return {"id": c.id, "title": c.title}

@router.post("/messages")
def send_message(req: SendMessageRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == req.conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    # Save User message
    user_msg = Message(conversation_id=conv.id, sender="user", content=req.content)
    db.add(user_msg)
    db.flush()

    # Build Candidate Profile Context
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    cand_skills = [us.skill_name for us in profile.skills] if profile and profile.skills else ["Python", "SQL"]
    target_role_title = profile.target_role if profile and profile.target_role else "Data Scientist"

    role = db.query(CareerRole).filter(CareerRole.title == target_role_title).first()
    role_skills = [rs.skill_name for rs in role.role_skills] if role else ["Python", "SQL", "Machine Learning"]
    
    missing_skills = [s for s in role_skills if s.lower() not in [cs.lower() for cs in cand_skills]]

    user_profile_context = {
        "target_role": target_role_title,
        "skills": cand_skills,
        "missing_skills": missing_skills,
        "readiness_score": profile.readiness_score if profile else 78
    }

    # Retrieve recent history
    history = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.created_at.desc()).limit(8).all()
    history_dicts = [{"sender": m.sender, "content": m.content} for m in reversed(history)]

    # Generate AI Coach Response
    ai_reply_text = ai_coach_service.generate_chat_response(user_profile_context, history_dicts, req.content)

    # Save Assistant message
    assistant_msg = Message(conversation_id=conv.id, sender="assistant", content=ai_reply_text)
    db.add(assistant_msg)

    # Update conversation title if default
    if conv.title == "New Career Chat" or conv.title == "Career Guidance Session":
        conv.title = req.content[:30] + "..." if len(req.content) > 30 else req.content

    db.commit()

    return {
        "id": assistant_msg.id,
        "conversation_id": conv.id,
        "sender": "assistant",
        "content": ai_reply_text,
        "created_at": assistant_msg.created_at
    }

@router.delete("/conversations/{conv_id}")
def delete_conversation(conv_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted successfully."}
