import httpx
import uuid

base_url = "https://careeriq-ai-neon.vercel.app"

email = f"all.qa.{uuid.uuid4().hex[:6]}@example.com"
password = "PassWord999!"

print("==================================================")
print("  TESTING ALL PROTECTED CAREERIQ ENDPOINTS")
print("==================================================\n")

# 1. Register & Login
httpx.post(f"{base_url}/api/auth/register", json={"full_name": "Full QA User", "email": email, "password": password}, timeout=20.0)
r_login = httpx.post(f"{base_url}/api/auth/login", json={"email": email, "password": password}, timeout=20.0)
token = r_login.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# Endpoints to test
endpoints = [
    ("GET", "/api/profile"),
    ("GET", "/api/career/roles"),
    ("GET", "/api/learning/recommendations"),
    ("GET", "/api/jobs"),
    ("GET", "/api/roadmap"),
    ("GET", "/api/notifications"),
    ("GET", "/api/coach/conversations"),
]

for item in endpoints:
    method = item[0]
    endpoint = item[1]
    payload = item[2] if len(item) > 2 else None

    if method == "GET":
        res = httpx.get(f"{base_url}{endpoint}", headers=headers, timeout=20.0)
    else:
        res = httpx.post(f"{base_url}{endpoint}", headers=headers, json=payload, timeout=20.0)

    print(f"Testing {method} {endpoint} -> Status Code: {res.status_code}")
    assert res.status_code in [200, 201], f"Endpoint {endpoint} failed with {res.status_code}: {res.text}"

print("\n==================================================")
print("  ALL PROTECTED ENDPOINTS VERIFIED 100% SUCCESSFUL!")
print("==================================================")
