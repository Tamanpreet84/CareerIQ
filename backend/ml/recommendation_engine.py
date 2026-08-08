import math
from typing import List, Dict

class CareerRecommendationEngine:
    """Data Science Recommendation System for Career Match & Skill Gaps."""

    def __init__(self):
        pass

    def _calculate_cosine_similarity(self, candidate_skills: List[str], role_skills: List[str]) -> float:
        """Calculate cosine similarity score between candidate skills and role required skills."""
        if not role_skills:
            return 0.5

        c_set = set(s.lower() for s in candidate_skills)
        r_set = set(s.lower() for s in role_skills)

        intersection = c_set.intersection(r_set)
        if not intersection:
            return 0.15

        # Cosine similarity formula: |A ∩ B| / (sqrt(|A|) * sqrt(|B|))
        similarity = len(intersection) / math.sqrt(max(len(c_set), 1) * len(r_set))
        
        # Scale to realistic percentages between 40% and 98%
        match_percentage = min(98, max(35, int(similarity * 120 + 25)))
        return match_percentage

    def match_user_to_roles(self, candidate_skills: List[str], candidate_experience: str, roles: List[dict]) -> List[dict]:
        """Compute match percentage for candidate against all roles."""
        matches = []
        for role in roles:
            required_skills = [rs["skill_name"] for rs in role.get("role_skills", [])]
            if not required_skills:
                required_skills = ["Python", "SQL"]  # fallback default

            match_pct = self._calculate_cosine_similarity(candidate_skills, required_skills)
            
            # Skill Gaps
            cand_skills_lower = [s.lower() for s in candidate_skills]
            missing_skills = []
            matching_skills = []

            for rs in role.get("role_skills", []):
                sname = rs["skill_name"]
                imp = rs.get("importance_level", "Important")
                if sname.lower() in cand_skills_lower:
                    matching_skills.append(sname)
                else:
                    missing_skills.append({"skill_name": sname, "importance": imp})

            matches.append({
                "role_id": role["id"],
                "title": role["title"],
                "category": role["category"],
                "match_percentage": match_pct,
                "demand_level": role["demand_level"],
                "avg_salary_median": role["avg_salary_median"],
                "matching_skills_count": len(matching_skills),
                "total_required_skills_count": len(required_skills),
                "missing_skills": missing_skills
            })

        # Sort by highest match percentage
        matches.sort(key=lambda x: x["match_percentage"], reverse=True)
        return matches

    def analyze_skill_gap(self, candidate_skills: List[str], role_name: str, role_required_skills: List[dict]) -> dict:
        """Classify missing skills into Critical, Important, and Optional gaps."""
        cand_lower = set(s.lower() for s in candidate_skills)
        
        critical_gaps = []
        important_gaps = []
        optional_gaps = []

        for item in role_required_skills:
            sname = item["skill_name"]
            imp = item.get("importance_level", "Important")
            if sname.lower() not in cand_lower:
                gap_obj = {
                    "skill_name": sname,
                    "importance": imp,
                    "why_it_matters": f"{sname} is essential for building scalable solutions in {role_name} positions.",
                    "difficulty": "Intermediate",
                    "estimated_learning_hours": 25
                }
                if imp == "Critical":
                    critical_gaps.append(gap_obj)
                elif imp == "Important":
                    important_gaps.append(gap_obj)
                else:
                    optional_gaps.append(gap_obj)

        total_required = len(role_required_skills)
        you_have = len(role_required_skills) - (len(critical_gaps) + len(important_gaps) + len(optional_gaps))

        return {
            "target_role": role_name,
            "total_required": total_required,
            "you_have": max(you_have, 0),
            "total_missing": len(critical_gaps) + len(important_gaps) + len(optional_gaps),
            "critical_gaps": critical_gaps,
            "important_gaps": important_gaps,
            "optional_gaps": optional_gaps
        }

recommendation_engine = CareerRecommendationEngine()
