"""
Skill Gap Analysis & Personalized Learning Roadmap Generator for InternMatch AI
Compares student skills to required competencies and constructs structured 4-week roadmaps.
"""
from skill_dictionary import CURATED_RESOURCES, SKILL_CATEGORIES

def analyze_skill_gap(student_skills, target_skills):
    """
    Analyzes existing vs missing skills and gathers curated learning resources.
    """
    s_skills = set(s.strip().lower() for s in student_skills)
    matched = []
    missing = []

    for req in target_skills:
        req_clean = req.strip()
        if req_clean.lower() in s_skills:
            matched.append(req_clean)
        else:
            missing.append(req_clean)

    resources = []
    for m in missing:
        if m in CURATED_RESOURCES:
            res = CURATED_RESOURCES[m].copy()
            res["skill"] = m
            resources.append(res)
        else:
            # Safe default genuine documentation
            resources.append({
                "skill": m,
                "title": f"{m} Documentation & Tutorial",
                "platform": "FreeCodeCamp & DevDocs",
                "url": f"https://devdocs.io/#q={m.lower()}",
                "type": "Tutorial & Reference"
            })

    total = len(target_skills)
    match_percentage = round((len(matched) / total * 100), 1) if total > 0 else 100.0

    return {
        "matched_skills": matched,
        "missing_skills": missing,
        "match_percentage": match_percentage,
        "resources": resources
    }

def generate_personalized_roadmap(missing_skills, domain="Software Engineering", track_number=1):
    """
    Generates a realistic 4-week structured learning roadmap covering up to 4 target skills.
    """
    skills_to_cover = [s for s in (missing_skills or []) if s] or ["Git", "SQL", "Docker", "System Design"]
    s1 = skills_to_cover[0]
    s2 = skills_to_cover[1] if len(skills_to_cover) > 1 else "REST APIs"
    s3 = skills_to_cover[2] if len(skills_to_cover) > 2 else s1
    s4 = skills_to_cover[3] if len(skills_to_cover) > 3 else s2

    roadmap = [
        {
            "week": 1,
            "title": f"Week 1 – Foundations of {s1}",
            "description": f"Master core syntax, installation, environment setup, and fundamental concepts of {s1}.",
            "topics": [
                f"Introduction to {s1} architecture and standards",
                "Hands-on syntax drills and basic problem solving",
                "Setting up development environment and version control"
            ],
            "resources": [CURATED_RESOURCES.get(s1, {
                "title": f"Official {s1} Guide",
                "url": f"https://devdocs.io/#q={s1.lower()}",
                "platform": "DevDocs"
            })],
            "milestone": f"Complete 5 basic practical exercises using {s1}.",
            "completed": False
        },
        {
            "week": 2,
            "title": f"Week 2 – Deep Dive & {s2} Integration",
            "description": f"Advance into intermediate concepts, API patterns, and integrating {s2} alongside {s1}.",
            "topics": [
                f"Core workflows and best practices with {s2}",
                "Error handling, debugging, and edge cases",
                "Building reusable modules and unit tests"
            ],
            "resources": [CURATED_RESOURCES.get(s2, {
                "title": f"Learning {s2}",
                "url": f"https://devdocs.io/#q={s2.lower()}",
                "platform": "DevDocs"
            })],
            "milestone": f"Build a working module combining {s1} and {s2}.",
            "completed": False
        },
        {
            "week": 3,
            "title": f"Week 3 – Applied {s3} & Portfolio Mini-Project",
            "description": f"Construct a real-world engineering mini project incorporating {s3} and {s4} with production-grade structure.",
            "topics": [
                f"Integrating {s3} architecture and component breakdown",
                f"Connecting data persistence, deployment, or automation with {s4}",
                "Documentation and README creation on GitHub"
            ],
            "resources": [CURATED_RESOURCES.get(s3, {
                "title": "GitHub Skills - Building Portfolio Projects",
                "url": "https://skills.github.com/",
                "platform": "GitHub"
            })],
            "milestone": f"Push completed {s3} + {s4} mini-project repository to GitHub.",
            "completed": False
        },
        {
            "week": 4,
            "title": f"Week 4 – {s4} Mastery, Interview Prep & Resume Sync",
            "description": f"Refine production skills in {s4}, solve mock interview challenges, and sync newly acquired skills into InternMatch AI.",
            "topics": [
                f"Performance tuning and real-world scenarios in {s4}",
                "Mock technical interview questions on newly learned skills",
                "Updating skills inventory and re-evaluating internship matches"
            ],
            "resources": [CURATED_RESOURCES.get(s4, {
                "title": "NeetCode System Design & Algorithms Roadmap",
                "url": "https://neetcode.io/roadmap",
                "platform": "NeetCode"
            })],
            "milestone": "Mark tasks complete and click Re-Sync to update your profile & compatibility scores.",
            "completed": False
        }
    ]

    return {
        "domain": domain,
        "track_number": track_number,
        "missing_skills": skills_to_cover[:4],
        "weeks": roadmap
    }
