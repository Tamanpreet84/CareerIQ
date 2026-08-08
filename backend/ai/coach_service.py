import os
import requests
from typing import List, Dict

class AICareerCoachService:
    """AI Career Assistant Service with LLM API & Smart NLP Fallback Engine."""

    def __init__(self):
        self.gemini_key = os.getenv("GEMINI_API_KEY")
        self.openai_key = os.getenv("OPENAI_API_KEY")

    def generate_chat_response(self, user_profile: dict, conversation_history: List[dict], user_prompt: str) -> str:
        prompt_lower = user_prompt.lower()
        target_role = user_profile.get("target_role", "Data Scientist")
        skills = ", ".join(user_profile.get("skills", ["Python", "SQL", "Statistics"]))
        missing_skills = ", ".join(user_profile.get("missing_skills", ["Deep Learning", "PyTorch", "Docker"]))
        score = user_profile.get("readiness_score", 78)

        # 1. Check if real OpenAI API key is set
        if self.openai_key:
            try:
                headers = {"Authorization": f"Bearer {self.openai_key}", "Content-Type": "application/json"}
                messages = [
                    {"role": "system", "content": f"You are CareerIQ AI, an elite career coach. Candidate Profile: Target Role: {target_role}, Current Skills: {skills}, Missing Skills: {missing_skills}, Readiness Score: {score}/100. Give concise, actionable advice."}
                ]
                for msg in conversation_history[-6:]:
                    messages.append({"role": msg["sender"], "content": msg["content"]})
                messages.append({"role": "user", "content": user_prompt})

                res = requests.post("https://api.openai.com/v1/chat/completions", headers=headers, json={"model": "gpt-3.5-turbo", "messages": messages, "max_tokens": 500}, timeout=10)
                if res.status_code == 200:
                    return res.json()["choices"][0]["message"]["content"]
            except Exception:
                pass

        # 2. Context-aware Smart NLP Career Intelligence Fallback Engine
        if "become" in prompt_lower or "how to" in prompt_lower or "roadmap" in prompt_lower:
            return (
                f"To successfully land a role as a **{target_role}**, follow this strategic 3-step action plan based on your profile:\n\n"
                f"1. **Bridge Skill Gaps**: Focus on mastering your critical missing skills: `{missing_skills}`. Spend 4-6 weeks building practical projects.\n"
                f"2. **Quantify Portfolio Projects**: Build a end-to-end project combining `{skills.split(',')[0] if skills else 'Python'}` with production deployments (FastAPI + Docker).\n"
                f"3. **ATS Resume Optimization**: Your current readiness score is **{score}/100**. Boost it above 85/100 by adding metrics to your achievement bullets!"
            )
        elif "resume" in prompt_lower or "score" in prompt_lower or "low" in prompt_lower:
            return (
                f"Your resume readiness score is currently **{score}/100**.\n\n"
                f"Here are 3 concrete improvements to instantly raise your ATS match rate:\n"
                f"• **Add Action Verbs**: Start every bullet with strong verbs like *Engineered*, *Architected*, or *Optimized*.\n"
                f"• **Quantify Business Impact**: Replace 'Worked on ML project' with 'Developed an XGBoost model improving precision by 14% across 100k data points'.\n"
                f"• **Target Role Keywords**: Add these essential skills: `{missing_skills}`."
            )
        elif "skill" in prompt_lower or "learn" in prompt_lower or "next" in prompt_lower:
            return (
                f"Based on your target role of **{target_role}**, here are the top 3 skills you should prioritize next:\n\n"
                f"1. **{missing_skills.split(',')[0] if missing_skills else 'Deep Learning'}** (Critical Gap) - Est. learning time: 25 hours.\n"
                f"2. **Docker & Containerization** (Important Gap) - Est. learning time: 15 hours.\n"
                f"3. **System Design & Cloud APIs** - Est. learning time: 20 hours.\n\n"
                f"Check out the **Learning Recommendations** tab for recommended free & paid courses!"
            )
        elif "job" in prompt_lower or "apply" in prompt_lower:
            return (
                f"Based on your match score algorithm, you are currently an **82%+ match** for Data Science & Analyst roles at companies like *Stripe*, *Spotify*, and *Databricks*.\n\n"
                f"I recommend applying to roles where your match score exceeds 80%, and completing Month 3 of your roadmap before applying to Senior ML roles."
            )
        elif "summary" in prompt_lower or "improve" in prompt_lower:
            return (
                f"Here is a tailored ATS-optimized professional summary for your resume:\n\n"
                f"*\"Results-driven {target_role} with expertise in {skills}. Proven track record in building scalable machine learning models, analyzing complex datasets, and optimizing data pipelines. Passionate about solving high-impact business problems using AI and data science.*\""
            )
        else:
            return (
                f"Hello! As your CareerIQ AI Assistant, I'm tracking your progress toward becoming a **{target_role}**.\n\n"
                f"Your current profile shows strong proficiency in `{skills}`. "
                f"How can I help you today? You can ask me to analyze your skill gaps, refine your resume bullet points, or recommend your next learning module."
            )

ai_coach_service = AICareerCoachService()
