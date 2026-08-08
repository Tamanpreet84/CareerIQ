import httpx
import uuid

base_url = "https://careeriq-ai-neon.vercel.app"

email = f"qa.full.{uuid.uuid4().hex[:6]}@example.com"
password = "TestPassword123!"

print("==================================================")
print("  CAREERIQ PRODUCTION AUTHENTICATION SUITE VERIFICATION")
print("==================================================\n")

# 1. REGISTER NEW USER
print("[1] TESTING POST /api/auth/register...")
r_reg = httpx.post(f"{base_url}/api/auth/register", json={
    "full_name": "Verified Production User",
    "email": email,
    "password": password
}, timeout=15.0)

print(f"Status Code: {r_reg.status_code}")
assert r_reg.status_code == 200, f"Registration failed with status {r_reg.status_code}: {r_reg.text}"
reg_data = r_reg.json()
print(f"Registration Message: {reg_data['message']}")
print(f"User ID: {reg_data['user_id']}")
dev_verification_token = reg_data["dev_verification_token"]
print(f"Verification Token Generated: {dev_verification_token[:15]}...\n")

# 2. VERIFY EMAIL TOKEN
print("[2] TESTING POST /api/auth/verify-email...")
r_ver = httpx.post(f"{base_url}/api/auth/verify-email", json={
    "token": dev_verification_token
}, timeout=15.0)
print(f"Status Code: {r_ver.status_code}")
assert r_ver.status_code == 200, f"Email verification failed: {r_ver.text}"
print(f"Response Message: {r_ver.json()['message']}\n")

# 3. LOGIN USER
print("[3] TESTING POST /api/auth/login...")
r_login = httpx.post(f"{base_url}/api/auth/login", json={
    "email": email,
    "password": password
}, timeout=15.0)
print(f"Status Code: {r_login.status_code}")
assert r_login.status_code == 200, f"Login failed: {r_login.text}"
login_data = r_login.json()
token = login_data["access_token"]
print(f"JWT Access Token Issued: {token[:20]}...")
print(f"User Role: {login_data['user']['role']}")
print(f"Is Verified: {login_data['user']['is_verified']}\n")

# 4. FETCH CURRENT USER SESSIONS (/api/auth/me)
print("[4] TESTING GET /api/auth/me (Protected Route)...")
r_me = httpx.get(f"{base_url}/api/auth/me", headers={"Authorization": f"Bearer {token}"}, timeout=15.0)
print(f"Status Code: {r_me.status_code}")
assert r_me.status_code == 200, f"Fetch user profile failed: {r_me.text}"
me_data = r_me.json()
print(f"Candidate Email: {me_data['email']}")
print(f"Target Role: {me_data['profile']['target_role']}")
print(f"Readiness Score: {me_data['profile']['readiness_score']}%\n")

# 5. TEST DUPLICATE EMAIL REGISTRATION
print("[5] TESTING DUPLICATE EMAIL HANDLING...")
r_dup = httpx.post(f"{base_url}/api/auth/register", json={
    "full_name": "Duplicate User",
    "email": email,
    "password": password
}, timeout=15.0)
print(f"Status Code: {r_dup.status_code}")
assert r_dup.status_code == 400, f"Expected 400 for duplicate email, got {r_dup.status_code}"
print(f"Error Detail: {r_dup.json()['detail']}\n")

# 6. FORGOT & RESET PASSWORD FLOW
print("[6] TESTING FORGOT PASSWORD & RESET FLOW...")
r_forgot = httpx.post(f"{base_url}/api/auth/forgot-password", json={"email": email}, timeout=15.0)
print(f"Forgot Password Status: {r_forgot.status_code}")
reset_token = r_forgot.json()["dev_reset_token"]

new_password = "NewSecurePassword456!"
r_reset = httpx.post(f"{base_url}/api/auth/reset-password", json={
    "token": reset_token,
    "new_password": new_password
}, timeout=15.0)
print(f"Reset Password Status: {r_reset.status_code}")
print(f"Reset Message: {r_reset.json()['message']}\n")

# 7. LOGIN WITH NEW PASSWORD
print("[7] TESTING LOGIN WITH NEW PASSWORD...")
r_relogin = httpx.post(f"{base_url}/api/auth/login", json={
    "email": email,
    "password": new_password
}, timeout=15.0)
print(f"Status Code: {r_relogin.status_code}")
assert r_relogin.status_code == 200, "Login with new password failed!"
print(f"Re-login Successful! Token issued.\n")

print("==================================================")
print("  ALL 7 PRODUCTION AUTHENTICATION FLOWS VERIFIED 100%!")
print("==================================================")
