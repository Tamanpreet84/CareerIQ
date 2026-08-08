import httpx
import uuid
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import io

base_url = "https://careeriq-ai-neon.vercel.app"

# 1. Create sample PDF resume in memory
pdf_buffer = io.BytesIO()
c = canvas.Canvas(pdf_buffer, pagesize=letter)
c.drawString(100, 750, "Jane Candidate")
c.drawString(100, 735, "Email: jane.candidate@example.com | Phone: (555) 019-2834")
c.drawString(100, 710, "Summary: Senior Data Scientist specializing in Machine Learning and Python.")
c.drawString(100, 685, "Skills: Python, SQL, Machine Learning, Deep Learning, PyTorch, Scikit-Learn, FastAPI")
c.drawString(100, 660, "Experience: Lead Data Scientist at AI Solutions Corp (2022 - Present)")
c.drawString(100, 645, "Education: Master of Science in Computer Science, Stanford University")
c.save()
pdf_bytes = pdf_buffer.getvalue()

email = f"resume.qa.{uuid.uuid4().hex[:6]}@example.com"
password = "ResumeSecurePass123!"

print("==================================================")
print("  CAREERIQ LIVE RESUME UPLOAD & AUTH VERIFICATION")
print("==================================================\n")

# 1. REGISTER NEW CANDIDATE
print("[1] REGISTERING CANDIDATE...")
r_reg = httpx.post(f"{base_url}/api/auth/register", json={
    "full_name": "Jane Candidate",
    "email": email,
    "password": password
}, timeout=20.0)
print(f"Registration Status: {r_reg.status_code}")
assert r_reg.status_code == 200, f"Registration failed: {r_reg.text}"

# 2. LOGIN CANDIDATE & GET JWT TOKEN
print("[2] LOGGING IN CANDIDATE...")
r_login = httpx.post(f"{base_url}/api/auth/login", json={
    "email": email,
    "password": password
}, timeout=20.0)
print(f"Login Status: {r_login.status_code}")
assert r_login.status_code == 200, f"Login failed: {r_login.text}"

token = r_login.json()["access_token"]
print(f"JWT Access Token: {token[:25]}...\n")

# 3. UPLOAD RESUME WITH BEARER TOKEN
print("[3] UPLOADING RESUME (POST /api/resume/upload with Bearer Token)...")
headers = {"Authorization": f"Bearer {token}"}
files = {"file": ("jane_candidate_resume.pdf", pdf_bytes, "application/pdf")}

r_upload = httpx.post(f"{base_url}/api/resume/upload", headers=headers, files=files, timeout=25.0)
print(f"Upload Status Code: {r_upload.status_code}")
print(f"Upload Response: {r_upload.text}\n")
assert r_upload.status_code == 200, f"Resume upload failed: {r_upload.text}"
print(f"Upload Success Message: {r_upload.json()['message']}\n")

# 4. FETCH RESUME ANALYSIS (GET /api/resume/analysis)
print("[4] FETCHING RESUME ANALYSIS (GET /api/resume/analysis)...")
r_analysis = httpx.get(f"{base_url}/api/resume/analysis", headers=headers, timeout=20.0)
print(f"Analysis Status Code: {r_analysis.status_code}")
assert r_analysis.status_code == 200, f"Fetch analysis failed: {r_analysis.text}"

analysis_data = r_analysis.json()
print(f"Overall ATS Score: {analysis_data.get('overall_score')}%")
print(f"Impact Score: {analysis_data.get('impact_score')}%")
print(f"Skill Score: {analysis_data.get('skill_score')}%")
print(f"Parsed Skills Extracted: {analysis_data.get('extracted_json', {}).get('skills')}\n")

print("==================================================")
print("  RESUME UPLOAD & PARSING AUTH FLOW 100% VERIFIED!")
print("==================================================")
