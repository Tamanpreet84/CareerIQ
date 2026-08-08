import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from backend.database.connection import get_db
from backend.database.models import User, Profile, EmailVerificationToken, PasswordResetToken, Notification
from backend.auth.security import get_password_hash, verify_password, get_current_user
from backend.auth.jwt_handler import create_access_token, generate_random_token

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# Request / Response Schemas
class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class VerifyEmailRequest(BaseModel):
    token: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

@router.post("/register")
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    # Check duplicate email
    existing_user = db.query(User).filter(User.email == req.email.lower()).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="An account with this email address already exists.")

    if len(req.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")

    # Create User
    hashed_pwd = get_password_hash(req.password)
    user = User(
        full_name=req.full_name,
        email=req.email.lower(),
        hashed_password=hashed_pwd,
        role="user",
        is_verified=False
    )
    db.add(user)
    db.flush()

    # Create default Profile
    profile = Profile(
        user_id=user.id,
        experience_level="0-1 years",
        target_role="Data Scientist",
        readiness_score=65
    )
    db.add(profile)

    # Create Email Verification Token
    token_str = generate_random_token()
    expire_time = datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    v_token = EmailVerificationToken(user_id=user.id, token=token_str, expires_at=expire_time)
    db.add(v_token)

    # Initial Welcome Notification
    notif = Notification(
        user_id=user.id,
        title="Welcome to CareerIQ!",
        message="Your account has been created. Please complete onboarding to generate your Career Readiness profile.",
        type="info"
    )
    db.add(notif)
    db.commit()

    # Console Dev Logger (Architecture fallback if SMTP credentials not provided)
    print(f"\n[DEVELOPMENT EMAIL VERIFICATION ARCHITECTURE LOG]")
    print(f"To: {user.email}")
    print(f"Subject: Verify your CareerIQ Account")
    print(f"Verification URL: http://localhost:5173/verify-email?token={token_str}\n")

    return {
        "message": "Registration successful! Please check your email for the verification link.",
        "user_id": user.id,
        "email": user.email,
        "dev_verification_token": token_str  # returned for instant dev convenience
    }

@router.post("/verify-email")
def verify_email(req: VerifyEmailRequest, db: Session = Depends(get_db)):
    v_token = db.query(EmailVerificationToken).filter(EmailVerificationToken.token == req.token).first()
    if not v_token:
        raise HTTPException(status_code=400, detail="Invalid or expired verification token.")

    if v_token.expires_at < datetime.datetime.utcnow():
        raise HTTPException(status_code=400, detail="Verification token has expired. Please request a new link.")

    user = db.query(User).filter(User.id == v_token.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    user.is_verified = True
    db.delete(v_token)
    db.commit()

    return {"message": "Email address successfully verified! You can now log in."}

@router.post("/login")
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email address or password.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account disabled. Please contact support.")

    access_token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_verified": user.is_verified
        }
    }

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user:
        # Return success for privacy to prevent user enumeration
        return {"message": "If an account exists with that email, a password reset link has been generated."}

    token_str = generate_random_token()
    expire_time = datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    reset_token = PasswordResetToken(user_id=user.id, token=token_str, expires_at=expire_time, is_used=False)
    db.add(reset_token)
    db.commit()

    print(f"\n[DEVELOPMENT PASSWORD RESET LOG]")
    print(f"To: {user.email}")
    print(f"Reset URL: http://localhost:5173/reset-password?token={token_str}\n")

    return {
        "message": "Password reset instructions sent. Please check your inbox or dev logs.",
        "dev_reset_token": token_str
    }

@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    if len(req.new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters long.")

    reset_token = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == req.token,
        PasswordResetToken.is_used == False
    ).first()

    if not reset_token or reset_token.expires_at < datetime.datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")

    user = db.query(User).filter(User.id == reset_token.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    user.hashed_password = get_password_hash(req.new_password)
    reset_token.is_used = True
    db.commit()

    return {"message": "Password successfully updated. You can now log in with your new password."}

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "is_verified": current_user.is_verified,
        "profile": {
            "degree": profile.degree if profile else None,
            "target_role": profile.target_role if profile else "Data Scientist",
            "experience_level": profile.experience_level if profile else "0-1 years",
            "readiness_score": profile.readiness_score if profile else 70
        } if profile else None
    }
