import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Add root directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.database.connection import engine, Base
from backend.database.seed import seed_database

# API Routers
from backend.api.auth import router as auth_router
from backend.api.profile import router as profile_router
from backend.api.resume import router as resume_router
from backend.api.career import router as career_router
from backend.api.jobs import router as jobs_router
from backend.api.learning import router as learning_router
from backend.api.roadmap import router as roadmap_router
from backend.api.salary import router as salary_router
from backend.api.coach import router as coach_router
from backend.api.admin import router as admin_router
from backend.api.notifications import router as notifications_router
from backend.api.report import router as report_router

# Auto-create tables safely
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print("Startup table creation note:", e)

app = FastAPI(
    title="CareerIQ API",
    description="Production REST API for CareerIQ AI Career Intelligence Platform",
    version="1.0.0"
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(resume_router)
app.include_router(career_router)
app.include_router(jobs_router)
app.include_router(learning_router)
app.include_router(roadmap_router)
app.include_router(salary_router)
app.include_router(coach_router)
app.include_router(admin_router)
app.include_router(notifications_router)
app.include_router(report_router)

@app.on_event("startup")
def on_startup():
    if not os.getenv("VERCEL"):
        try:
            seed_database()
        except Exception as e:
            print("Startup seeding note:", e)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CareerIQ Backend API",
        "version": "1.0.0",
        "database": "SQLite / PostgreSQL Ready"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
