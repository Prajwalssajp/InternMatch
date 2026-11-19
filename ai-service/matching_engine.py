"""
AI-Based Matching Engine for InternMatch AI
Implements the 4-Factor Weighted Formula:
Compatibility Score = (Skill * 0.50) + (Interest * 0.20) + (Project * 0.20) + (Eligibility * 0.10)
Uses TF-IDF + Cosine Similarity and hard eligibility filters.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def calculate_text_similarity(text1, text2):
    """Computes Cosine Similarity (0-100) using TF-IDF."""
    if not text1.strip() or not text2.strip():
        return 50.0
    try:
        vectorizer = TfidfVectorizer(stop_words='english')
        tfidf = vectorizer.fit_transform([text1, text2])
        sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return round(float(sim * 100), 1)
    except Exception:
        # Fallback keyword overlap
        w1 = set(text1.lower().split())
        w2 = set(text2.lower().split())
        overlap = len(w1 & w2) / max(len(w1 | w2), 1)
        return round(float(overlap * 100), 1)

def check_mandatory_eligibility(student, internship):
    """
    Checks mandatory eligibility requirements:
    - Minimum CGPA
    - Eligible branch
    - Minimum Semester
    Returns (is_eligible, reason)
    """
    student_cgpa = float(student.get("cgpa", 0.0))
    min_cgpa = float(internship.get("min_cgpa", 0.0))
    if student_cgpa < min_cgpa:
        return False, f"Candidate CGPA ({student_cgpa}) is below required minimum ({min_cgpa})."

    # Branch check
    eligible_branches = internship.get("eligible_branches", [])
    if isinstance(eligible_branches, str):
        eligible_branches = [b.strip() for b in eligible_branches.split(",")]
    
    student_branch = student.get("branch", "").strip().lower()
    if eligible_branches:
        branch_matched = any(
            eb.strip().lower() in student_branch or student_branch in eb.strip().lower() or eb.strip().lower() == "all"
            for eb in eligible_branches
        )
        if not branch_matched:
            return False, f"Branch ({student.get('branch')}) is not listed in eligible branches."

    # Semester check
    student_sem = int(student.get("semester", 5))
    min_sem = int(internship.get("min_semester", 4))
    if student_sem < min_sem:
        return False, f"Candidate semester ({student_sem}) is lower than minimum ({min_sem})."

    return True, "All mandatory eligibility criteria met."

def calculate_compatibility_score(student, internship):
    """
    Calculates detailed 4-factor compatibility score:
    1. Skill Score (50%)
    2. Interest and Domain Score (20%)
    3. Project Experience Score (20%)
    4. Eligibility Score (10%)
    """
    is_eligible, eligibility_reason = check_mandatory_eligibility(student, internship)

    # 1. Skill Matching (50%)
    student_skills = set(s.strip().lower() for s in student.get("skills", []))
    raw_req_skills = internship.get("required_skills", [])
    if isinstance(raw_req_skills, str):
        raw_req_skills = [s.strip() for s in raw_req_skills.split(",")]
    
    req_skills = [s.strip() for s in raw_req_skills if s.strip()]
    matched_skills = []
    missing_skills = []

    for req in req_skills:
        if req.lower() in student_skills:
            matched_skills.append(req)
        else:
            missing_skills.append(req)

    if len(req_skills) > 0:
        skill_score = (len(matched_skills) / len(req_skills)) * 100.0
    else:
        skill_score = 100.0
    skill_score = min(max(skill_score, 0.0), 100.0)

    # 2. Interest and Domain Matching (20%)
    student_interests = " ".join(student.get("interests", []))
    if not student_interests:
        student_interests = " ".join(student.get("preferred_domains", []))
    
    internship_domain = internship.get("domain", "") + " " + internship.get("title", "")
    interest_sim = calculate_text_similarity(student_interests, internship_domain)
    # Give a healthy baseline if student has broad interest
    interest_score = min(max(interest_sim * 1.2 + 20.0 if student_interests else 50.0, 0.0), 100.0)

    # 3. Project Experience Matching (20%)
    projects = student.get("projects", [])
    if isinstance(projects, list):
        projects_text = " ".join(projects)
    else:
        projects_text = str(projects)

    internship_desc = internship.get("description", "") + " " + " ".join(req_skills)
    project_sim = calculate_text_similarity(projects_text, internship_desc)
    project_score = min(max(project_sim * 1.3 + 25.0 if projects_text else 40.0, 0.0), 100.0)

    # 4. Eligibility Score (10%)
    if is_eligible:
        student_cgpa = float(student.get("cgpa", 8.0))
        min_cgpa = float(internship.get("min_cgpa", 7.0))
        # Margin above cutoff
        cgpa_bonus = min(max((student_cgpa - min_cgpa) * 20.0, 0.0), 30.0)
        eligibility_score = min(70.0 + cgpa_bonus, 100.0)
    else:
        eligibility_score = 0.0

    # 4-Factor Weighted Matching Formula:
    # Compatibility Score = (Skill * 0.50) + (Interest * 0.20) + (Project * 0.20) + (Eligibility * 0.10)
    raw_total = (
        (skill_score * 0.50) +
        (interest_score * 0.20) +
        (project_score * 0.20) +
        (eligibility_score * 0.10)
    )

    total_score = round(raw_total, 1)

    # Recommendation Reason
    if not is_eligible:
        recommendation_reason = f"Not eligible: {eligibility_reason}"
    elif total_score >= 80:
        recommendation_reason = f"Outstanding match ({total_score}%) with {len(matched_skills)}/{len(req_skills)} required technical skills and strong project background."
    elif total_score >= 60:
        recommendation_reason = f"Good match ({total_score}%) with strong domain interest. Up-skilling in {', '.join(missing_skills[:2])} will make candidate ideal."
    else:
        recommendation_reason = f"Moderate match ({total_score}%). Has foundational concepts but missing {len(missing_skills)} key required skills."

    return {
        "is_eligible": is_eligible,
        "eligibility_reason": eligibility_reason,
        "skill_score": round(skill_score, 1),
        "interest_score": round(interest_score, 1),
        "project_score": round(project_score, 1),
        "eligibility_score": round(eligibility_score, 1),
        "compatibility_score": total_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendation_reason": recommendation_reason
    }

def rank_candidates_for_internship(candidates, internship):
    """
    Ranks candidate applicants for an internship:
    - Filters mandatory eligibility
    - Sorts by Compatibility Score descending
    """
    scored = []
    for cand in candidates:
        match_res = calculate_compatibility_score(cand, internship)
        scored.append({
            "candidate": cand,
            "match": match_res
        })

    # Sort: Eligible first, then descending by compatibility_score
    scored.sort(key=lambda x: (1 if x["match"]["is_eligible"] else 0, x["match"]["compatibility_score"]), reverse=True)
    return scored
