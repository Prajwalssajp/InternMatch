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

def generate_personalized_roadmap(missing_skills, domain="Software Engineering"):
    """
    Generates a realistic 4-week structured learning roadmap.
    Week 1: Core Fundamentals
    Week 2: Practical Exercises & Tooling
    Week 3: Hands-on Portfolio Mini-Project
    Week 4: Optimization, Testing & Resume Integration
    """
    skills_to_cover = missing_skills[:4] if missing_skills else ["Git", "SQL", "Docker"]
    primary_skill = skills_to_cover[0] if skills_to_cover else "Full-Stack Development"
    secondary_skill = skills_to_cover[1] if len(skills_to_cover) > 1 else "Database Integration"

    roadmap = [
        {
            "week": 1,
            "title": f"Week 1 – Foundations of {primary_skill}",
            "description": f"Master core syntax, installation, environment setup, and fundamental concepts of {primary_skill}.",
            "topics": [
                f"Introduction to {primary_skill} architecture and standards",
                "Hands-on syntax drills and basic problem solving",
                "Setting up development environment and version control"
            ],
            "resources": [CURATED_RESOURCES.get(primary_skill, {
                "title": f"Official {primary_skill} Guide",
                "url": "https://devdocs.io/",
                "platform": "DevDocs"
            })],
            "milestone": f"Complete 5 basic practical exercises using {primary_skill}.",
            "completed": False
        },
        {
            "week": 2,
            "title": f"Week 2 – Deep Dive & {secondary_skill} Integration",
            "description": f"Advance into intermediate concepts, API patterns, and integrating {secondary_skill}.",
            "topics": [
                f"Data handling and querying with {secondary_skill}",
                "Error handling, debugging, and edge cases",
                "Building reusable modules and unit tests"
            ],
            "resources": [CURATED_RESOURCES.get(secondary_skill, {
                "title": f"Learning {secondary_skill}",
                "url": "https://www.w3schools.com/",
                "platform": "W3Schools"
            })],
            "milestone": f"Build a working module combining {primary_skill} and {secondary_skill}.",
            "completed": False
        },
        {
            "week": 3,
            "title": "Week 3 – Hands-on Mini Project Development",
            "description": "Construct a full-fledged mini project solving a real-world Information Science domain problem.",
            "topics": [
                "System architecture planning and component breakdown",
                "Implementation of business logic and database persistence",
                "Documentation and README creation on GitHub"
            ],
            "resources": [{
                "title": "GitHub Skills - Building Portfolio Projects",
                "url": "https://skills.github.com/",
                "platform": "GitHub"
            }],
            "milestone": "Push completed open-source mini-project repository to GitHub.",
            "completed": False
        },
        {
            "week": 4,
            "title": "Week 4 – Optimization, Interview Prep & Resume Polish",
            "description": "Prepare for internship technical interviews and align resume keywords with company job descriptions.",
            "topics": [
                "Time and space complexity optimization and code review",
                "Mock technical interview questions on newly learned skills",
                "Adding project and verified skills to InternMatch AI profile"
            ],
            "resources": [{
                "title": "NeetCode System Design & Algorithms Roadmap",
                "url": "https://neetcode.io/roadmap",
                "platform": "NeetCode"
            }],
            "milestone": "Update InternMatch AI profile, re-analyze resume, and apply to target internships.",
            "completed": False
        }
    ]

    return {
        "domain": domain,
        "missing_skills": missing_skills,
        "weeks": roadmap
    }
