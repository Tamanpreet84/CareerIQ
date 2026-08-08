import httpx
import uuid

base_url = "https://careeriq-ai-neon.vercel.app"
email = f"prod.qa.{uuid.uuid4().hex[:6]}@example.com"
pwd = "Password123!"

print("=== TESTING REGISTRATION ===")
r_reg = httpx.post(f"{base_url}/api/auth/register", json={
    "full_name": "Production QA User",
    "email": email,
    "password": pwd
}, timeout=15.0)

print("Status Code:", r_reg.status_code)
print("Content-Type:", r_reg.headers.get("content-type"))
print("Raw Response Body:\n", r_reg.text)
