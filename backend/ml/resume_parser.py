import re
import os

class ResumeParser:
    """NLP & Regex Resume Parsing Engine for PDF and DOCX files."""

    def __init__(self):
        # Known common skills for keyword extraction
        self.known_skills = [
            "Python", "SQL", "Machine Learning", "Deep Learning", "NLP", "PyTorch", "TensorFlow",
            "Scikit-Learn", "Pandas", "NumPy", "Statistics", "Data Visualization", "Power BI",
            "Tableau", "Computer Vision", "FastAPI", "Node.js", "TypeScript", "React", "PostgreSQL",
            "MongoDB", "Redis", "Docker", "Kubernetes", "AWS", "GCP", "Git", "CI/CD", "GraphQL",
            "Java", "Go", "Microservices", "REST APIs", "System Design", "Agile/Scrum",
            "Cybersecurity", "Data Engineering", "Apache Spark", "Apache Kafka", "Snowflake"
        ]

    def extract_text(self, file_path: str, file_type: str) -> str:
        """Extract raw text from PDF or DOCX file."""
        text = ""
        try:
            if file_type == "application/pdf" or file_path.endswith(".pdf"):
                import PyPDF2
                with open(file_path, "rb") as f:
                    reader = PyPDF2.PdfReader(f)
                    for page in reader.pages:
                        extracted = page.extract_text()
                        if extracted:
                            text += extracted + "\n"
            elif file_type.endswith("wordprocessingml.document") or file_path.endswith(".docx"):
                import docx
                doc = docx.Document(file_path)
                for para in doc.paragraphs:
                    text += para.text + "\n"
            else:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    text = f.read()
        except Exception as e:
            text = f"Text extraction fallback for {os.path.basename(file_path)}: {str(e)}"
        return text.strip()

    def parse_resume(self, text: str) -> dict:
        """Parse structured fields from extracted text."""
        email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
        phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)

        # Extract name (heuristic: first non-empty line)
        lines = [line.strip() for line in text.split("\n") if line.strip()]
        name = lines[0] if lines else "Candidate Name"
        if len(name) > 50 or "@" in name or "Resume" in name:
            name = "Applicant"

        # Skill extraction via NLP keyword matching
        found_skills = []
        lower_text = text.lower()
        for skill in self.known_skills:
            # Word boundary regex search
            pattern = r'\b' + re.escape(skill.lower()) + r'\b'
            if re.search(pattern, lower_text):
                found_skills.append(skill)

        # Education extraction heuristic
        education = []
        edu_keywords = ["bachelor", "master", "phd", "b.s", "m.s", "university", "college", "degree"]
        for line in lines:
            if any(k in line.lower() for k in edu_keywords):
                education.append(line)

        # Experience bullet point extraction
        experience = []
        exp_keywords = ["intern", "developer", "engineer", "analyst", "assistant", "manager", "lead", "associate"]
        for line in lines:
            if any(k in line.lower() for k in exp_keywords):
                experience.append({"title": line, "company": "Extracted Experience", "duration": "Recent"})

        return {
            "name": name,
            "email": email_match.group(0) if email_match else "not_found@example.com",
            "phone": phone_match.group(0) if phone_match else "Not provided",
            "skills": list(set(found_skills)),
            "education": education[:3],
            "experience": experience[:4],
            "raw_text_length": len(text)
        }

parser_engine = ResumeParser()
