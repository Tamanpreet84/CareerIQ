# CareerIQ — System Architecture Specification

## Overview

CareerIQ is designed around a decoupled, API-first architecture:
- **Presentation Layer**: Client-side React 18 SPA with TypeScript, Tailwind CSS design system, and state context handlers.
- **Service API Layer**: FastAPI async web server delivering typed JSON REST endpoints and OAuth2 JWT security.
- **Data Science & ML Engine**: Embedded scikit-learn models, PyPDF2/python-docx NLP text extractors, TF-IDF skill matchers, and salary regression models.
- **Relational Data Layer**: 18 SQLAlchemy models supporting user accounts, verification tokens, resumes, career roles, skill taxonomy, jobs, roadmaps, notifications, and chat histories.

---

## 18 Database Relational Models Schema

1. `User`: Core authentication entity (email, password hash, role, verification status).
2. `EmailVerificationToken`: Token string & expiration date for email verification.
3. `PasswordResetToken`: Single-use token string for password resets.
4. `Profile`: Candidate details (degree, university, experience level, target role, readiness score).
5. `Skill`: Master taxonomy of technical and business skills.
6. `UserSkill`: Link table between candidate profiles and skills with proficiency ratings.
7. `Resume`: File metadata, file path, and raw extracted text.
8. `ResumeAnalysis`: Scores for ATS, formatting, impact, skills, and extracted JSON fields.
9. `CareerRole`: Master career roles with average salary bounds, growth rate, and demand level.
10. `RoleSkill`: Required skills per career role with importance tier (Critical/Important/Optional).
11. `Job`: Job postings with required skill JSON array, salary range, location, and remote status.
12. `SavedJob`: User bookmarked jobs link table.
13. `Course`: Learning resources with provider, URL, rating, level, and price tier.
14. `Recommendation`: Action items and learning suggestions generated for candidates.
15. `Roadmap`: Candidate 6-month career roadmap container.
16. `RoadmapTask`: Milestone task items per month with completed state persistence.
17. `Conversation`: AI Assistant chat session container.
18. `Message`: Individual chat messages between user and AI Assistant.
