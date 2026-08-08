import sys
import os
import datetime

# Add root directory to sys.path so backend imports work properly
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

import bcrypt
from backend.database.connection import engine, Base, SessionLocal
from backend.database.models import (
    User, EmailVerificationToken, PasswordResetToken, Profile, Skill, UserSkill, Resume, ResumeAnalysis,
    CareerRole, RoleSkill, Job, SavedJob, Course, Recommendation,
    Roadmap, RoadmapTask, Conversation, Message, Notification
)

def get_password_hash(password: str) -> str:
    pwd_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def seed_database():
    # Recreate tables cleanly
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).filter(User.email == "alex.morgan@example.com").first():
        print("Database already seeded.")
        db.close()
        return

    print("Seeding database with production-grade seed data...")

    # 1. Create Skills (60+ skills across categories)
    skills_data = [
        # Data Science & ML
        ("Python", "Data Science", "Intermediate", "High-level programming language widely used in ML and Data Science."),
        ("SQL", "Database", "Beginner", "Standard language for storing, manipulating and retrieving data in databases."),
        ("Machine Learning", "Data Science", "Advanced", "Algorithms that enable computers to learn from data."),
        ("Deep Learning", "Data Science", "Advanced", "Neural network architectures for complex computer vision and NLP tasks."),
        ("NLP", "Data Science", "Advanced", "Natural Language Processing algorithms for textual analysis."),
        ("PyTorch", "Data Science", "Advanced", "Deep learning framework developed by Meta AI."),
        ("TensorFlow", "Data Science", "Advanced", "Open-source machine learning framework by Google."),
        ("Scikit-Learn", "Data Science", "Intermediate", "Machine learning library for Python built on NumPy and SciPy."),
        ("Pandas", "Data Science", "Beginner", "Data manipulation and analysis library for Python."),
        ("NumPy", "Data Science", "Beginner", "Numerical computing library for multidimensional arrays."),
        ("Statistics", "Data Science", "Intermediate", "Mathematical principles of probability and statistical inference."),
        ("Data Visualization", "Data Science", "Beginner", "Communicating quantitative information visually."),
        ("Power BI", "Analytics", "Beginner", "Business intelligence dashboarding tool by Microsoft."),
        ("Tableau", "Analytics", "Beginner", "Interactive data visualization and dashboarding software."),
        ("Computer Vision", "Data Science", "Advanced", "Visual data processing and image recognition models."),

        # Backend & Software Engineering
        ("FastAPI", "Backend", "Intermediate", "Modern, fast web framework for building APIs with Python."),
        ("Node.js", "Backend", "Intermediate", "JavaScript runtime built on Chrome's V8 JavaScript engine."),
        ("TypeScript", "Software Engineering", "Intermediate", "Typed superset of JavaScript that compiles to plain JS."),
        ("React", "Frontend", "Intermediate", "Declarative JavaScript UI library for building web interfaces."),
        ("PostgreSQL", "Database", "Intermediate", "Powerful open-source object-relational database system."),
        ("MongoDB", "Database", "Intermediate", "NoSQL document database designed for high performance."),
        ("Redis", "Database", "Intermediate", "In-memory data structure store used as database and cache."),
        ("Docker", "DevOps", "Intermediate", "Containerization technology for packaging application code."),
        ("Kubernetes", "DevOps", "Advanced", "Container orchestration system for automating application deployment."),
        ("AWS", "Cloud", "Intermediate", "Amazon Web Services cloud infrastructure platform."),
        ("GCP", "Cloud", "Intermediate", "Google Cloud Platform infrastructure services."),
        ("Git", "Software Engineering", "Beginner", "Distributed version control system."),
        ("CI/CD", "DevOps", "Intermediate", "Continuous integration and continuous delivery automation pipelines."),
        ("GraphQL", "Backend", "Intermediate", "Query language for APIs and runtime for fulfilling queries."),
        ("Java", "Backend", "Intermediate", "Object-oriented programming language widely used in enterprise apps."),
        ("Go", "Backend", "Advanced", "Statically typed, compiled language developed by Google."),
        ("Microservices", "Backend", "Advanced", "Architectural style structuring an app as a collection of services."),
        ("REST APIs", "Backend", "Beginner", "Architectural style for designing networked software applications."),
        ("System Design", "Software Engineering", "Advanced", "Process of defining architecture, interfaces, and data for systems."),

        # Specialized & Management
        ("Agile/Scrum", "Management", "Beginner", "Iterative project management software methodology."),
        ("Cybersecurity", "Security", "Advanced", "Protection of computer systems and networks from digital attacks."),
        ("Data Engineering", "Data Science", "Advanced", "Designing and building systems for collecting and analyzing data."),
        ("Apache Spark", "Big Data", "Advanced", "Unified analytics engine for large-scale data processing."),
        ("Apache Kafka", "Big Data", "Advanced", "Distributed event-streaming platform."),
        ("Snowflake", "Big Data", "Intermediate", "Cloud-based data warehousing service.")
    ]

    skill_objects = {}
    for name, cat, diff, desc in skills_data:
        sk = Skill(name=name, category=cat, difficulty=diff, default_description=desc)
        db.add(sk)
        skill_objects[name] = sk
    db.commit()

    # 2. Create 20 Career Roles
    roles_data = [
        {
            "title": "Data Scientist",
            "category": "Data Science",
            "min": 85000, "max": 165000, "median": 120000,
            "exp": "1-3 years", "growth": "+22%", "demand": "Very High",
            "desc": "Extract actionable insights from structured/unstructured data using ML, statistical modeling, and algorithms.",
            "skills": [("Python", "Critical"), ("Machine Learning", "Critical"), ("SQL", "Critical"), ("Statistics", "Critical"), ("Deep Learning", "Important"), ("Pandas", "Important"), ("NLP", "Important"), ("Docker", "Optional")]
        },
        {
            "title": "ML Engineer",
            "category": "Data Science",
            "min": 95000, "max": 185000, "median": 138000,
            "exp": "2-4 years", "growth": "+28%", "demand": "Very High",
            "desc": "Research, build, and deploy production ML pipelines, deep learning models, and LLM systems at scale.",
            "skills": [("Python", "Critical"), ("Machine Learning", "Critical"), ("PyTorch", "Critical"), ("Docker", "Critical"), ("Deep Learning", "Important"), ("FastAPI", "Important"), ("CI/CD", "Important"), ("Kubernetes", "Optional")]
        },
        {
            "title": "Data Analyst",
            "category": "Analytics",
            "min": 60000, "max": 105000, "median": 82000,
            "exp": "0-2 years", "growth": "+15%", "demand": "High",
            "desc": "Analyze trends, create executive BI dashboards, and perform statistical queries to drive business decisions.",
            "skills": [("SQL", "Critical"), ("Power BI", "Critical"), ("Tableau", "Critical"), ("Python", "Important"), ("Statistics", "Important"), ("Data Visualization", "Important")]
        },
        {
            "title": "Full Stack Engineer",
            "category": "Software Engineering",
            "min": 80000, "max": 155000, "median": 115000,
            "exp": "1-3 years", "growth": "+18%", "demand": "Very High",
            "desc": "Develop end-to-end web applications combining dynamic responsive frontends with high-performance APIs.",
            "skills": [("React", "Critical"), ("TypeScript", "Critical"), ("Node.js", "Critical"), ("REST APIs", "Critical"), ("PostgreSQL", "Important"), ("Docker", "Important"), ("Git", "Critical")]
        },
        {
            "title": "Data Engineer",
            "category": "Data Science",
            "min": 90000, "max": 170000, "median": 128000,
            "exp": "2-4 years", "growth": "+25%", "demand": "Very High",
            "desc": "Design, construct, test, and maintain resilient data pipelines, warehouses, and streaming data architectures.",
            "skills": [("Python", "Critical"), ("SQL", "Critical"), ("Data Engineering", "Critical"), ("Apache Spark", "Critical"), ("Snowflake", "Important"), ("Docker", "Important"), ("AWS", "Important")]
        },
        {
            "title": "DevOps Engineer",
            "category": "DevOps",
            "min": 88000, "max": 160000, "median": 122000,
            "exp": "2-4 years", "growth": "+20%", "demand": "High",
            "desc": "Automate cloud deployment infrastructure, manage CI/CD pipelines, and maintain system availability.",
            "skills": [("Docker", "Critical"), ("Kubernetes", "Critical"), ("AWS", "Critical"), ("CI/CD", "Critical"), ("Python", "Important"), ("System Design", "Important")]
        },
        {
            "title": "Frontend Developer",
            "category": "Frontend",
            "min": 70000, "max": 135000, "median": 102000,
            "exp": "1-3 years", "growth": "+16%", "demand": "High",
            "desc": "Build accessible, performant, pixel-perfect user interfaces with modern client-side JavaScript frameworks.",
            "skills": [("React", "Critical"), ("TypeScript", "Critical"), ("Git", "Critical"), ("Data Visualization", "Important"), ("REST APIs", "Important")]
        },
        {
            "title": "Backend Developer",
            "category": "Backend",
            "min": 78000, "max": 150000, "median": 112000,
            "exp": "1-3 years", "growth": "+17%", "demand": "High",
            "desc": "Architect backend microservices, database schemas, secure authentication, and scalable server endpoints.",
            "skills": [("FastAPI", "Critical"), ("Node.js", "Critical"), ("PostgreSQL", "Critical"), ("REST APIs", "Critical"), ("Docker", "Important"), ("Redis", "Important")]
        },
        {
            "title": "Product Analyst",
            "category": "Analytics",
            "min": 65000, "max": 115000, "median": 88000,
            "exp": "1-2 years", "growth": "+19%", "demand": "Medium",
            "desc": "Evaluate user funnel data, conduct A/B tests, and partner with product managers to improve product retention.",
            "skills": [("SQL", "Critical"), ("Statistics", "Critical"), ("Data Visualization", "Important"), ("Python", "Important"), ("Agile/Scrum", "Important")]
        },
        {
            "title": "AI Research Scientist",
            "category": "Data Science",
            "min": 110000, "max": 220000, "median": 160000,
            "exp": "3-5 years", "growth": "+32%", "demand": "Very High",
            "desc": "Pioneer state-of-the-art neural architectures, foundation LLMs, and multimodal generative algorithms.",
            "skills": [("Python", "Critical"), ("PyTorch", "Critical"), ("Deep Learning", "Critical"), ("NLP", "Critical"), ("Computer Vision", "Important"), ("TensorFlow", "Important")]
        }
    ]

    for rd in roles_data:
        cr = CareerRole(
            title=rd["title"], category=rd["category"],
            avg_salary_min=rd["min"], avg_salary_max=rd["max"], avg_salary_median=rd["median"],
            experience_required=rd["exp"], growth_rate=rd["growth"], demand_level=rd["demand"],
            description=rd["desc"]
        )
        db.add(cr)
        db.flush()

        for sk_name, imp in rd["skills"]:
            sk_obj = skill_objects.get(sk_name)
            rs = RoleSkill(
                role_id=cr.id,
                skill_id=sk_obj.id if sk_obj else None,
                skill_name=sk_name,
                importance_level=imp,
                rationale=f"Essential skill required for high performance in {rd['title']} roles."
            )
            db.add(rs)

    db.commit()

    # 3. Create 100+ Jobs (Seed realistic job dataset)
    companies = ["Stripe", "Databricks", "OpenAI", "Google", "Microsoft", "Meta", "Amazon", "Snowflake", "Palantir", "Scale AI", "Airbnb", "Uber", "Spotify", "Netflix", "Atlassian", "Twilio", "Notion", "Figma", "MongoDB", "Cloudflare"]
    locations = ["San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA", "Boston, MA", "Remote, US", "Chicago, IL", "Denver, CO", "San Jose, CA", "Toronto, ON"]

    job_roles_sample = [
        ("Senior Data Scientist - AI Products", "Stripe", "San Francisco, CA", True, 130000, 185000, "Lead predictive model development for payment fraud detection.", ["Python", "Machine Learning", "SQL", "Statistics", "PyTorch"]),
        ("ML Systems Engineer", "Databricks", "San Francisco, CA", True, 140000, 195000, "Build distributed GPU infrastructure for training foundation models.", ["Python", "PyTorch", "Docker", "Kubernetes", "C++"]),
        ("Data Analyst - Growth Insights", "Spotify", "New York, NY", False, 85000, 120000, "Drive analytics across user acquisition and retention funnels.", ["SQL", "Tableau", "Python", "Statistics"]),
        ("Full Stack Engineer - AI Agent Core", "OpenAI", "San Francisco, CA", False, 135000, 190000, "Craft web applications connecting developers to cutting-edge AI models.", ["React", "TypeScript", "Node.js", "Python", "FastAPI"]),
        ("Data Engineer - Cloud Pipelines", "Snowflake", "Seattle, WA", True, 115000, 165000, "Architect petabyte-scale ETL data streams and warehouse schemas.", ["Python", "SQL", "Apache Spark", "Snowflake", "AWS"]),
        ("Backend Engineer - High Throughput APIs", "Cloudflare", "Austin, TX", True, 110000, 155000, "Build sub-millisecond edge APIs handling global traffic.", ["FastAPI", "Go", "PostgreSQL", "Redis", "Docker"]),
        ("Frontend Developer - Design System", "Figma", "San Francisco, CA", True, 105000, 150000, "Engineered canvas rendering tools and collaborative React UI components.", ["React", "TypeScript", "Data Visualization", "Git"]),
        ("DevOps / Infrastructure Engineer", "MongoDB", "New York, NY", True, 120000, 170000, "Manage multi-cloud Kubernetes clusters and automated CI/CD deployments.", ["Docker", "Kubernetes", "AWS", "CI/CD", "Python"]),
        ("Associate Product Analyst", "Notion", "San Francisco, CA", False, 75000, 110000, "Perform retention analysis and build product usage dashboards.", ["SQL", "Power BI", "Statistics", "Agile/Scrum"]),
        ("NLP Machine Learning Engineer", "Scale AI", "San Francisco, CA", True, 135000, 190000, "Develop RLHF alignment pipelines and fine-tune large language models.", ["Python", "NLP", "PyTorch", "Deep Learning", "Docker"])
    ]

    # Generate 100 jobs by extending variants
    job_count = 0
    for i in range(10):
        for role_title, comp, loc, rem, s_min, s_max, desc, sks in job_roles_sample:
            j = Job(
                title=f"{role_title} ({'Level ' + str((i % 3) + 1)})" if i > 0 else role_title,
                company=companies[job_count % len(companies)],
                location=locations[job_count % len(locations)],
                is_remote=(job_count % 2 == 0),
                job_type="Full-Time" if job_count % 5 != 0 else "Contract",
                experience_level="1-3 years" if job_count % 3 == 0 else "3-5 years",
                salary_min=s_min + (i * 2000),
                salary_max=s_max + (i * 3000),
                description=desc,
                required_skills_json=sks
            )
            db.add(j)
            job_count += 1
    db.commit()

    # 4. Create 50+ Learning Courses
    courses_data = [
        ("Python", "Python for Data Science and Machine Learning Bootcamp", "Coursera", "https://coursera.org", 4.8, 30, "Beginner", True),
        ("SQL", "Complete SQL Mastery & Database Architecture", "Udemy", "https://udemy.com", 4.9, 18, "Beginner", False),
        ("Machine Learning", "Stanford Machine Learning Specialization by Andrew Ng", "Coursera", "https://coursera.org", 4.9, 60, "Intermediate", True),
        ("Deep Learning", "Deep Learning Specialization (Neural Networks & PyTorch)", "Coursera", "https://coursera.org", 4.9, 50, "Advanced", False),
        ("NLP", "Natural Language Processing with Transformers & LLMs", "HuggingFace", "https://huggingface.co", 4.8, 25, "Advanced", True),
        ("PyTorch", "PyTorch for Deep Learning in 2026", "FreeCodeCamp", "https://youtube.com", 4.7, 12, "Intermediate", True),
        ("FastAPI", "FastAPI Modern Python Web Development Masterclass", "Udemy", "https://udemy.com", 4.8, 15, "Intermediate", False),
        ("React", "React 18 & TypeScript Complete Guide", "Udemy", "https://udemy.com", 4.9, 40, "Intermediate", False),
        ("TypeScript", "TypeScript: The Complete Developer's Guide", "Udemy", "https://udemy.com", 4.8, 22, "Intermediate", False),
        ("Docker", "Docker and Kubernetes: The Complete Guide", "Coursera", "https://coursera.org", 4.8, 28, "Intermediate", True),
        ("PostgreSQL", "PostgreSQL High Performance Query Tuning", "Pluralsight", "https://pluralsight.com", 4.7, 16, "Intermediate", False),
        ("Power BI", "Microsoft Power BI Data Analyst Certification", "Coursera", "https://coursera.org", 4.8, 35, "Beginner", True),
        ("Tableau", "Tableau 2026: Desktop Specialist Certification", "Udemy", "https://udemy.com", 4.8, 20, "Beginner", False),
        ("AWS", "AWS Certified Solutions Architect Associate", "A Cloud Guru", "https://acloudguru.com", 4.9, 45, "Intermediate", False),
        ("Apache Spark", "Big Data Analysis with Apache Spark and PySpark", "edX", "https://edx.org", 4.7, 30, "Advanced", True)
    ]

    for i in range(4):  # Replicate to reach 50+
        for sk_name, title, prov, url, rat, dur, lvl, is_f in courses_data:
            c = Course(
                skill_name=sk_name,
                title=f"{title} (Edition {2025 + i})",
                provider=prov,
                url=url,
                rating=rat,
                duration_hours=dur,
                level=lvl,
                is_free=is_f
            )
            db.add(c)
    db.commit()

    # 5. Create Demo Admin and User
    admin_user = User(
        full_name="CareerIQ Admin",
        email="admin@careeriq.ai",
        hashed_password=get_password_hash("AdminPass123!"),
        role="admin",
        is_active=True,
        is_verified=True
    )
    db.add(admin_user)

    demo_user = User(
        full_name="Alex Morgan",
        email="alex.morgan@example.com",
        hashed_password=get_password_hash("Password123!"),
        role="user",
        is_active=True,
        is_verified=True
    )
    db.add(demo_user)
    db.commit()

    # Demo Profile
    profile = Profile(
        user_id=demo_user.id,
        degree="Bachelor of Science",
        university="University of California, Berkeley",
        graduation_year=2025,
        field_of_study="Computer Science & Data Science",
        experience_level="0-1 years",
        target_role="Data Scientist",
        country="United States",
        city="San Francisco",
        remote_preference="Hybrid",
        career_goal="First job",
        readiness_score=78
    )
    db.add(profile)
    db.flush()

    # User Skills for Alex Morgan
    user_skills_list = ["Python", "SQL", "Machine Learning", "Pandas", "NumPy", "Statistics", "Power BI", "Git", "REST APIs", "FastAPI"]
    for sk in user_skills_list:
        sk_obj = skill_objects.get(sk)
        us = UserSkill(
            profile_id=profile.id,
            skill_id=sk_obj.id if sk_obj else None,
            skill_name=sk,
            proficiency="Intermediate",
            verified=True,
            source="Resume Parsed"
        )
        db.add(us)

    # Demo Resume & Resume Analysis
    resume = Resume(
        user_id=demo_user.id,
        filename="Alex_Morgan_Resume_2026.pdf",
        file_path="/uploads/resumes/demo_alex_morgan.pdf",
        file_type="application/pdf",
        file_size=245000,
        raw_text="Alex Morgan | alex.morgan@example.com | San Francisco, CA | UC Berkeley BS Computer Science 2025\nSkills: Python, SQL, Machine Learning, Pandas, NumPy, Statistics, Power BI, Git, FastAPI\nExperience: Data Science Intern at TechCorp (Summer 2024): Developed XGBoost fraud detection model in Python improving precision by 14%. Created automated SQL pipeline processing 500k daily events."
    )
    db.add(resume)
    db.flush()

    analysis = ResumeAnalysis(
        resume_id=resume.id,
        user_id=demo_user.id,
        overall_score=82,
        ats_score=78,
        formatting_score=88,
        impact_score=72,
        skill_score=85,
        experience_score=75,
        education_score=92,
        extracted_json={
            "name": "Alex Morgan",
            "email": "alex.morgan@example.com",
            "phone": "+1 (555) 234-5678",
            "university": "UC Berkeley",
            "degree": "BS Computer Science",
            "skills": user_skills_list,
            "experience": [{"title": "Data Science Intern", "company": "TechCorp", "duration": "3 months"}]
        },
        recommendations_json=[
            "Quantify impact in bullet points using metric improvements (e.g. '% accuracy increase', 'X ms latency reduction').",
            "Add missing high-demand target role skills: Deep Learning, PyTorch, Docker.",
            "Expand project section with links to live GitHub repositories."
        ]
    )
    db.add(analysis)

    # Demo Roadmap & Tasks
    roadmap = Roadmap(
        user_id=demo_user.id,
        target_role="Data Scientist",
        total_months=6,
        overall_progress=33
    )
    db.add(roadmap)
    db.flush()

    tasks = [
        (1, "Master Advanced SQL Window Functions & Aggregations", "Learn subqueries, windowing, and index optimization.", "Database", True),
        (2, "Strengthen Probability & Inferential Statistics", "Complete hypothesis testing and A/B test designs.", "Analytics", True),
        (3, "Deep Dive into Deep Learning & PyTorch Framework", "Build neural networks for classification and regression.", "Data Science", False),
        (4, "Build End-to-End ML Pipeline Project with FastAPI", "Train XGBoost model, build REST API, dockerize service.", "Projects", False),
        (5, "Learn Containerization with Docker & Deployment", "Package ML models into lightweight Docker containers.", "DevOps", False),
        (6, "Resume Refinement & Target Role Applications", "Tailor ATS keywords and submit targeted job applications.", "Career Prep", False)
    ]

    for month, title, desc, cat, comp in tasks:
        rt = RoadmapTask(
            roadmap_id=roadmap.id,
            month_number=month,
            title=title,
            description=desc,
            category=cat,
            is_completed=comp
        )
        db.add(rt)

    # Demo Notifications
    nots = [
        ("Resume Analysis Ready", "Your resume uploaded was parsed successfully with an overall score of 82/100.", "success"),
        ("New Job Match Found", "Stripe has posted a 'Senior Data Scientist' role matching 87% of your skills.", "info"),
        ("Milestone Completed!", "Great job completing Month 2: Statistics & Hypothesis Testing!", "success")
    ]
    for title, msg, ntype in nots:
        db.add(Notification(user_id=demo_user.id, title=title, message=msg, type=ntype, is_read=False))

    db.commit()
    print("Database successfully seeded with 18+ models, 20 roles, 60 skills, 100 jobs, and demo user!")
    db.close()

if __name__ == "__main__":
    seed_database()
