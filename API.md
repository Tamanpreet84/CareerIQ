# CareerIQ — REST API Reference

All backend REST API endpoints are hosted under `/api`.

---

## 🔑 Auth Endpoints (`backend/api/auth.py`)
- `POST /api/auth/register` — Register user, generate verification token.
- `POST /api/auth/verify-email` — Verify email token (`{ "token": "..." }`).
- `POST /api/auth/login` — Authenticate user and return JWT bearer access token.
- `POST /api/auth/forgot-password` — Generate password reset token link.
- `POST /api/auth/reset-password` — Update user password using reset token.
- `GET /api/auth/me` — Get current authenticated user profile.

---

## 👤 Profile Endpoints (`backend/api/profile.py`)
- `GET /api/profile` — Fetch candidate profile and verified skills.
- `PUT /api/profile` — Update candidate education, target role, and location.
- `POST /api/profile/skills` — Add new skill chip.
- `DELETE /api/profile/skills/{skill_id}` — Remove skill chip.

---

## 📄 Resume & ATS Endpoints (`backend/api/resume.py`)
- `POST /api/resume/upload` — Upload PDF/DOCX resume file and parse text.
- `GET /api/resume/analysis` — Retrieve ATS score breakdown and recommendations.
- `PUT /api/resume/fields` — Edit extracted resume fields.
- `POST /api/resume/improve-bullet` — AI bullet point enhancer.

---

## 🎯 Career Matching & Skill Gaps (`backend/api/career.py`)
- `GET /api/career/roles` — Get list of 20+ roles ranked by Cosine Match %.
- `GET /api/career/roles/{role_id}` — Get role details, salary range, and skill gaps.
- `GET /api/career/skill-gaps` — Get candidate skill gap breakdown.

---

## 🗺 Roadmap Endpoints (`backend/api/roadmap.py`)
- `GET /api/roadmap` — Fetch 6-month career roadmap and overall progress %.
- `PUT /api/roadmap/tasks/{task_id}` — Update milestone completion state or title.
- `POST /api/roadmap/tasks` — Add custom milestone task.

---

## 💼 Jobs Endpoints (`backend/api/jobs.py`)
- `GET /api/jobs` — Search jobs by title, location, remote preference, or skills.
- `POST /api/jobs/{job_id}/save` — Save job to bookmarks.
- `DELETE /api/jobs/{job_id}/save` — Unsave job.
- `GET /api/jobs/saved` — Get candidate saved jobs.

---

## 💵 Salary Endpoints (`backend/api/salary.py`)
- `GET /api/salary/insights` — Get ML salary regression estimates and experience/location breakdowns.

---

## 🤖 AI Career Coach (`backend/api/coach.py`)
- `GET /api/coach/conversations` — Fetch chat conversations list.
- `POST /api/coach/conversations` — Start new conversation session.
- `POST /api/coach/messages` — Send user message and get AI response.
- `DELETE /api/coach/conversations/{conv_id}` — Delete chat session.

---

## 📄 Report Endpoints (`backend/api/report.py`)
- `GET /api/report/download-pdf` — Download candidate PDF report document.
