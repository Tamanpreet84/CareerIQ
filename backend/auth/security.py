import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.database.models import User, Profile
from backend.auth.jwt_handler import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        pwd_bytes = plain_password.encode('utf-8')[:72]
        hash_bytes = hashed_password.encode('utf-8')
        return bcrypt.checkpw(pwd_bytes, hash_bytes)
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    pwd_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    user_id = payload.get("sub")
    email = payload.get("email")
    role = payload.get("role", "user")

    if user_id is None:
        raise credentials_exception

    user = None
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
    except Exception:
        pass

    if user is None and email:
        try:
            user = db.query(User).filter(User.email == email.lower()).first()
        except Exception:
            pass

    # Serverless container database auto-provisioning fallback for valid JWT tokens
    if user is None and email:
        try:
            user = User(
                id=int(user_id),
                full_name=email.split("@")[0].capitalize(),
                email=email.lower(),
                hashed_password="",
                role=role,
                is_verified=True
            )
            db.add(user)
            db.flush()

            profile = Profile(
                user_id=user.id,
                experience_level="0-1 years",
                target_role="Data Scientist",
                readiness_score=65
            )
            db.add(profile)
            db.commit()
        except Exception:
            db.rollback()
            try:
                user = db.query(User).filter(User.email == email.lower()).first()
            except Exception:
                user = None

    if user is None:
        raise credentials_exception

    return user

def get_current_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user
