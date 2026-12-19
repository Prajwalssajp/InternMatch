"""
AI-Based Matching Engine for InternMatch AI
Implements the 4-Factor Weighted Formula:
Compatibility Score = (Skill * 0.50) + (Interest * 0.20) + (Project * 0.20) + (Eligibility * 0.10)
Uses TF-IDF + Cosine Similarity, domain synonym expansion, fuzzy token matching, and hard eligibility filters.
"""
import re
from difflib import SequenceMatcher
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DOMAIN_SYNONYMS = {
    "ml": "machine learning ml",
    "ai": "artificial intelligence ai",
    "genai": "generative ai artificial intelligence llm nlp",
    "llm": "large language model artificial intelligence nlp",
    "dl": "deep learning neural network ai",
    "nlp": "natural language processing text ai",
    "fullstack": "full stack frontend backend web systems enterprise",
    "full stack": "full stack frontend backend web systems enterprise",
    "web": "web frontend backend full stack javascript react node",
    "cloud": "cloud computing cloud infrastructure aws gcp google cloud azure devops",
    "devops": "devops ci cd docker kubernetes linux cloud infrastructure",
    "sre": "site reliability engineering kubernetes docker linux cloud",
    "fintech": "fintech financial technology payments banking",
    "data": "data science data analytics engineering sql pandas",
    "analytics": "analytics business intelligence data visualization sql pandas",
    "security": "cybersecurity security network penetration testing",
    "cybersecurity": "cybersecurity security network defense cryptography",
    "mobile": "mobile android kotlin app development",
}

SKILL_ALIASES = {
    "js": "javascript",
    "ts": "typescript",
    "reactjs": "react",
    "react.js": "react",
    "nodejs": "node.js",
    "node": "node.js",
    "expressjs": "express.js",
    "express": "express.js",
    "nextjs": "next.js",
    "postgres": "postgresql",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "ml": "machine learning",
    "dl": "deep learning",
    "ai": "artificial intelligence",
    "gcp": "google cloud",
    "dsa": "data structures",
    "db": "sql",
    "tailwindcss": "tailwind css",
    "tailwind": "tailwind css",
}

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "built", "by", "for", "from",
    "in", "into", "is", "it", "of", "on", "or", "project", "systems", "the",
    "to", "using", "with", "work", "application", "intern", "engineer", "developer"
}


def ensure_list(val):
    if isinstance(val, list):
        return [str(v).strip() for v in val if str(v).strip()]
    if isinstance(val, str):
        return [v.strip() for v in val.split(",") if v.strip()]
    return []


def tokenize(text):
    words = re.findall(r"[a-z0-9\+\#\.]+", (text or "").lower())
    return [w for w in words if len(w) > 1 and w not in STOP_WORDS]


def expand_text(text):
    lower = (text or "").lower()
    extras = [lower]
    for key, expansion in DOMAIN_SYNONYMS.items():
        if re.search(rf"\b{re.escape(key)}\b", lower):
            extras.append(expansion)
    return " ".join(extras)


def calculate_text_similarity(text1, text2):
    """Computes Cosine Similarity (0-100) using TF-IDF with domain expansion."""
    t1 = expand_text(text1).strip()
    t2 = expand_text(text2).strip()
    if not t1 or not t2:
        return 0.0
    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        tfidf = vectorizer.fit_transform([t1, t2])
        sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return round(float(sim * 100), 1)
    except Exception:
        w1 = set(tokenize(t1))
        w2 = set(tokenize(t2))
        overlap = len(w1 & w2) / max(len(w1 | w2), 1)
        return round(float(overlap * 100), 1)


def fuzzy_token_overlap(source_text, target_text):
    """Returns 0-100 overlap supporting minor typos (e.g. 'larning' -> 'learning')."""
    src_tokens = tokenize(expand_text(source_text))
    tgt_tokens = tokenize(expand_text(target_text))
    if not src_tokens or not tgt_tokens:
        return 0.0

    tgt_set = set(tgt_tokens)
    matched = 0.0
    for st in src_tokens:
        if st in tgt_set:
            matched += 1.0
        elif len(st) >= 4:
            best = max(
                (SequenceMatcher(None, st, tt).ratio() for tt in tgt_set if len(tt) >= 4),
                default=0.0
            )
            if best >= 0.80:
                matched += 0.85

    # Coverage relative to shorter meaningful token set prevents dilution when user adds more entries
    denom = max(min(len(set(src_tokens)), len(tgt_set)), 1)
    return min((matched / denom) * 100.0, 100.0)


def normalize_skill(skill):
    clean = skill.strip().lower()
    return SKILL_ALIASES.get(clean, clean)


COMPUTING_BRANCH_TOKENS = (
    "information science", "ise", "is&e",
    "information technology", "dept of it",
    "computer science", "cse", "cs&e", "computer engineering",
    "software engineering", "artificial intelligence", "ai & ml", "aiml",
    "data science", "ai & ds", "aids"
)

BRANCH_ABBR_MAP = {
    "ise": "information science and engineering",
    "is&e": "information science and engineering",
    "it": "information technology",
    "cse": "computer science and engineering",
    "cs&e": "computer science and engineering",
    "cs": "computer science",
    "aiml": "artificial intelligence and machine learning",
    "ece": "electronics and communication engineering",
    "eee": "electrical and electronics engineering",
    "mech": "mechanical engineering",
}


def canonicalize_branch(branch_text):
    raw = str(branch_text or "").strip().lower()
    return BRANCH_ABBR_MAP.get(raw, raw)


def is_computing_branch(branch_text):
    b = canonicalize_branch(branch_text)
    if b in ("it", "cs", "ai"):
        return True
    return any(tok in b for tok in COMPUTING_BRANCH_TOKENS)


def check_mandatory_eligibility(student, internship):
    """
    Checks mandatory eligibility requirements:
    - Minimum CGPA
    - Eligible branch (supports abbreviations like ISE, CSE, IT, AI&ML)
    - Minimum Semester
    Returns (is_eligible, reason)
    """
    student_cgpa = float(student.get("cgpa") or 0.0)
    min_cgpa = float(internship.get("min_cgpa") or 0.0)
    if student_cgpa < min_cgpa:
        return False, f"Candidate CGPA ({student_cgpa}) is below required minimum ({min_cgpa})."

    eligible_branches = ensure_list(internship.get("eligible_branches", []))
    student_branch_raw = str(student.get("branch") or "").strip()
    student_branch = canonicalize_branch(student_branch_raw)

    if eligible_branches and student_branch:
        student_is_computing = is_computing_branch(student_branch)
        branch_matched = any(
            canonicalize_branch(eb) in student_branch
            or student_branch in canonicalize_branch(eb)
            or canonicalize_branch(eb) == "all"
            or (student_is_computing and is_computing_branch(eb))
            for eb in eligible_branches
        )
        if not branch_matched:
            return False, f"Branch ({student_branch_raw}) is not listed in eligible branches ({', '.join(eligible_branches)})."

    student_sem = int(student.get("semester") or 5)
    min_sem = int(internship.get("min_semester") or 4)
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
    raw_student_skills = ensure_list(student.get("skills", []))
    student_skills_norm = {normalize_skill(s) for s in raw_student_skills}
    req_skills = ensure_list(internship.get("required_skills", []))

    matched_skills = []
    missing_skills = []
    for req in req_skills:
        req_norm = normalize_skill(req)
        if req_norm in student_skills_norm or any(
            SequenceMatcher(None, req_norm, ss).ratio() >= 0.88
            for ss in student_skills_norm if len(req_norm) >= 4
        ):
            matched_skills.append(req)
        else:
            missing_skills.append(req)

    skill_score = (len(matched_skills) / len(req_skills)) * 100.0 if req_skills else 100.0
    skill_score = min(max(skill_score, 0.0), 100.0)

    # 2. Interest and Domain Matching (20%)
    # Evaluate each interest/domain independently so adding new interests NEVER dilutes existing matches
    interests_list = list(dict.fromkeys(
        ensure_list(student.get("interests", [])) + ensure_list(student.get("preferred_domains", []))
    ))
    internship_domain_text = " ".join([
        str(internship.get("domain") or ""),
        str(internship.get("title") or ""),
        " ".join(req_skills),
        str(internship.get("description") or "")
    ])

    if not interests_list:
        interest_score = 25.0
    else:
        item_scores = []
        for item in interests_list:
            tfidf_sim = calculate_text_similarity(item, internship_domain_text)
            fuzzy_sim = fuzzy_token_overlap(item, internship_domain_text)
            combined = max(tfidf_sim * 1.45, fuzzy_sim * 0.92)
            item_scores.append(min(combined, 100.0))

        item_scores.sort(reverse=True)
        best_interest = item_scores[0]
        second_interest = item_scores[1] if len(item_scores) > 1 else best_interest
        breadth_bonus = min(len(interests_list) * 4.0, 16.0)
        interest_score = min(max(20.0 + (best_interest * 0.55) + (second_interest * 0.15) + breadth_bonus, 25.0), 100.0)

    # 3. Project Experience Matching (20%)
    # Evaluate each project individually so adding relevant/typos-tolerant projects strictly boosts score
    projects_list = ensure_list(student.get("projects", []))
    meaningful_projects = [
        p for p in projects_list
        if "[one line description]" not in p.lower() and "[project url" not in p.lower()
    ]
    effective_projects = meaningful_projects or projects_list

    internship_project_text = " ".join([
        str(internship.get("title") or ""),
        str(internship.get("domain") or ""),
        str(internship.get("description") or ""),
        " ".join(req_skills)
    ])

    if not projects_list:
        project_score = 20.0
    else:
        proj_scores = []
        for proj in effective_projects:
            tfidf_sim = calculate_text_similarity(proj, internship_project_text)
            fuzzy_sim = fuzzy_token_overlap(proj, internship_project_text)
            combined = max(tfidf_sim * 1.5, fuzzy_sim * 0.90)
            proj_scores.append(min(combined, 100.0))

        proj_scores.sort(reverse=True)
        best_proj = proj_scores[0]
        second_proj = proj_scores[1] if len(proj_scores) > 1 else best_proj * 0.7
        depth_bonus = min(len(effective_projects) * 6.0, 18.0)
        project_score = min(max(18.0 + (best_proj * 0.55) + (second_proj * 0.15) + depth_bonus, 25.0), 100.0)

    # 4. Eligibility Score (10%)
    if is_eligible:
        student_cgpa = float(student.get("cgpa") or 8.0)
        min_cgpa = float(internship.get("min_cgpa") or 7.0)
        cgpa_bonus = min(max((student_cgpa - min_cgpa) * 15.0, 0.0), 12.0)

        student_sem = int(student.get("semester") or 5)
        min_sem = int(internship.get("min_semester") or 4)
        sem_bonus = min(max((student_sem - min_sem) * 2.5, 0.0), 4.0)

        pref_locs = [l.lower() for l in ensure_list(student.get("preferred_locations", []))]
        intern_loc = str(internship.get("location") or "").lower()
        work_mode = str(internship.get("work_mode") or "").lower()
        loc_bonus = 4.0 if any(
            loc in intern_loc or loc in work_mode or work_mode == "remote"
            for loc in pref_locs
        ) else (2.0 if pref_locs else 0.0)

        eligibility_score = min(80.0 + cgpa_bonus + sem_bonus + loc_bonus, 100.0)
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

    if not is_eligible:
        recommendation_reason = f"Not eligible: {eligibility_reason}"
    elif total_score >= 80:
        recommendation_reason = f"Outstanding match ({total_score}%) with {len(matched_skills)}/{len(req_skills)} required technical skills and strong project background."
    elif total_score >= 60:
        missing_txt = ", ".join(missing_skills[:2]) if missing_skills else "core tools"
        recommendation_reason = f"Good match ({total_score}%) with strong domain alignment. Up-skilling in {missing_txt} will boost readiness."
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

    scored.sort(key=lambda x: (1 if x["match"]["is_eligible"] else 0, x["match"]["compatibility_score"]), reverse=True)
    return scored
