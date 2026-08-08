# CareerIQ — AI Career Intelligence Platform

> **Tagline**: *"Turn your skills into your next career opportunity."*

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-success?style=for-the-badge&logo=vercel)](https://careeriq-eight.vercel.app)
- **Live Demo Production App**: [https://careeriq-eight.vercel.app](https://careeriq-eight.vercel.app)
- **GitHub Repository**: [https://github.com/Tamanpreet84/CareerIQ](https://github.com/Tamanpreet84/CareerIQ)

CareerIQ is a commercial-grade, full-stack **AI Career Intelligence Platform** designed for students, graduates, and job seekers. It combines Data Science, Machine Learning, NLP, Recommendation Systems, Generative AI, and modern web development to provide actionable career analytics, resume ATS scoring, skill gap identification, salary estimation, personalized career roadmaps, and a 24/7 AI Career Coach.

---

## 🌟 Key Features & SaaS Modules

1. **Sticky SaaS Landing Page & Auth Flow**
   - High-converting hero section with interactive analytics graphics.
   - Complete authentication flow: Registration, Email Verification (with development token fallback), JWT Login, Forgot Password, and Reset Password.
   - 6-Step Interactive Onboarding Wizard (Education, Experience, Skills Tagging, Target Role, Location, Career Goal).

2. **Resume Intelligence & ATS Analyzer**
   - Upload PDF and DOCX resume files.
   - NLP & regex entity extraction for skills, contact information, education, and work experience.
   - ATS Scoring Engine evaluating keyword density, section formatting, and impact metrics.
   - **AI Bullet Point Enhancer**: Rewrites passive resume bullet points into quantified, metric-driven statements.

3. **Cosine Career Role Matching Engine**
   - Compares candidate skill vectors against 20+ top career categories (Data Scientist, ML Engineer, Full Stack, Data Analyst, DevOps, etc.).
   - Computes real-time vector match percentages.

4. **Skill Gap Taxonomy**
   - Categorizes missing skills into **Critical**, **Important**, and **Optional** gaps with learning rationale and estimated study hours.

5. **Personalized Learning Recommendation Engine**
   - Filterable catalog of 50+ courses (Free/Paid, Level, Provider) dynamically prioritized to bridge missing candidate skills.

6. **Interactive 6-Month Career Roadmap**
   - Multi-month milestone tracker with task completion state persistence (`PUT /api/roadmap/tasks/{task_id}`) and custom task creation.

7. **Job Search & Saved Opportunities**
   - Real-time job search interface with match percentage indicators and save/unsave bookmarking.

8. **Salary Regression Intelligence**
   - Statistical salary prediction model trained on experience level, location indices, and skill weights.
   - Clearly labeled as a **Statistical Estimate** with explicit disclaimer.

9. **24/7 AI Career Assistant Coach**
   - Interactive chat interface with conversation history, suggested prompt chips, message copying, and candidate profile context injection.

10. **Admin Dashboard & Settings**
    - Platform metrics (Users, Resume Analyses, Jobs Index, AI Requests).
    - PDF Career Report Downloader (`GET /api/report/download-pdf`).
    - System-wide Light/Dark Theme Switcher.

---

## 🏗 Tech Stack & Architecture

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts.
- **Backend API**: Python 3.11+, FastAPI, Uvicorn, Pydantic, PyPDF2, python-docx.
- **Database**: SQLAlchemy 2.0 ORM with 18 Relational Models (`User`, `Profile`, `Skill`, `UserSkill`, `Resume`, `ResumeAnalysis`, `CareerRole`, `RoleSkill`, `Job`, `SavedJob`, `Course`, `Recommendation`, `Roadmap`, `RoadmapTask`, `Conversation`, `Message`, `Notification`, `EmailVerificationToken`, `PasswordResetToken`). Default SQLite with PostgreSQL support.
- **ML / Data Science**: scikit-learn (TF-IDF vectorizer, Cosine Similarity, Ridge Salary Regression), NLTK NLP matching.
- **Testing**: `pytest` integration test suite.

---

## 🚀 Local Installation & Setup Instructions

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 2. Backend Setup
```bash
# Navigate to project root
cd C:\Users\taman\.gemini\antigravity\scratch\CareerIQ

# Install Python dependencies
pip install -r backend/requirements.txt

# Run Database Seeder
python backend/database/seed.py

# Start Backend API Server (Port 8000)
python backend/main.py
```

### 3. Frontend Setup
```bash
# Install NPM dependencies
npm install

# Start Frontend Dev Server (Port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Running Automated Tests

Per Quality Gate requirements, run backend tests before deployment or code commits:
```bash
pytest backend/tests/
```

To run TypeScript frontend build check:
```bash
npm run build
```

---

## 🔐 Credentials & Environment Setup

Copy `.env.example` to `.env`:
```env
JWT_SECRET=super_secret_careeriq_jwt_key_2026_change_in_prod
DATABASE_URL=sqlite:///./careeriq.db
# Optional real AI keys:
# GEMINI_API_KEY=your_gemini_key
# OPENAI_API_KEY=your_openai_key
```

- **Demo Candidate Account**: `alex.morgan@example.com` / `Password123!`
- **Demo Admin Account**: `admin@careeriq.ai` / `AdminPass123!`
