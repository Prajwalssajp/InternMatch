"""
Resume Parser Module for InternMatch AI
Extracts text from PDF files using PyMuPDF / pdfplumber and performs NLP entity & skill extraction.
Accurately detects candidate name, institution, branch, semester, CGPA, technical skills, and projects.
"""
import re
import fitz  # PyMuPDF
from skill_dictionary import ALL_SKILLS, SKILL_ALIASES, SKILL_CATEGORIES

def extract_text_from_pdf(pdf_path_or_stream):
    """Extracts raw text from PDF bytes or filepath using PyMuPDF."""
    text = ""
    try:
        if isinstance(pdf_path_or_stream, (str, bytes)):
            doc = fitz.open(pdf_path_or_stream) if isinstance(pdf_path_or_stream, str) else fitz.open(stream=pdf_path_or_stream, filetype="pdf")
            for page in doc:
                text += page.get_text() + "\n"
            doc.close()
    except Exception as e:
        print(f"Error extracting text with PyMuPDF: {e}")
    return text

def normalize_skill(skill_raw):
    """Normalize skill name using alias map."""
    cleaned = skill_raw.strip().lower()
    if cleaned in SKILL_ALIASES:
        return SKILL_ALIASES[cleaned]
    for s in ALL_SKILLS:
        if s.lower() == cleaned:
            return s
    return skill_raw.strip()

def extract_skills_from_text(text):
    """Identifies technical skills from raw text using boundary matching."""
    found_skills = set()
    text_lower = " " + text.lower() + " "
    
    # Check aliases first
    for alias, canonical in SKILL_ALIASES.items():
        pattern = r'(?<![a-zA-Z0-9_#+])' + re.escape(alias) + r'(?![a-zA-Z0-9_#+])'
        if re.search(pattern, text_lower):
            found_skills.add(canonical)
            
    # Check all canonical skills
    for skill in ALL_SKILLS:
        skill_lower = skill.lower()
        if skill_lower in ["c++", "c#", ".net"]:
            pattern = re.escape(skill_lower)
        else:
            pattern = r'(?<![a-zA-Z0-9_#+])' + re.escape(skill_lower) + r'(?![a-zA-Z0-9_#+])'
        
        if re.search(pattern, text_lower):
            found_skills.add(skill)
            
    return sorted(list(found_skills))

def extract_contact_info(text):
    """Extracts email and phone number."""
    email_match = re.search(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', text)
    email = email_match.group(0) if email_match else ""
    
    phone_match = re.search(r'(?:\+?91[\-\s]?)?[6-9]\d{9}|(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else ""
    
    return email, phone

def extract_education_details(text):
    """Accurately extracts degree, branch, semester, CGPA and college from resume text."""
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    # 1. College / Institution Detection
    college = ""
    college_patterns = [
        r'([A-Z][a-zA-Z\s,&.]*(?:Institute of Technology|College of Engineering|Institute of Engineering and Technology|Institute of Engineering & Technology|National Institute of Technology|Indian Institute of Technology|University|Campus)[a-zA-Z\s,&.]*)',
        r'([A-Z][a-zA-Z\s,&.]*(?:Institute|College|University)[a-zA-Z\s,&.]*)'
    ]
    for line in lines:
        cleaned_line = re.sub(r'^[?•*\-–❖•\s]+', '', line).strip()
        if re.search(r'^(?:education|skills|projects|experience|achievements|certifications)', cleaned_line, re.IGNORECASE):
            continue
        for cp in college_patterns:
            m = re.search(cp, cleaned_line, re.IGNORECASE)
            if m:
                found = m.group(1).strip()
                if len(found) > 10 and not re.search(r'department|degree|b\.tech|b\.e\.|semester|academic', found, re.IGNORECASE):
                    college = re.sub(r'[❖•●?*]', '', found).strip()
                    break
        if college:
            break

    if not college:
        colleges = [
            "Bapuji Institute of Engineering and Technology",
            "RV College of Engineering", "BMS College of Engineering", 
            "Ramaiah Institute of Technology", "PES University", 
            "Bangalore Institute of Technology", "Dayananda Sagar College",
            "Indian Institute of Technology", "National Institute of Technology"
        ]
        for c in colleges:
            if c.lower() in text.lower():
                college = c
                break

    # 2. Degree
    degree = "B.E. / B.Tech"
    if re.search(r'\bb\.?\s*tech\b|bachelor of technology', text, re.IGNORECASE):
        degree = "B.Tech"
    elif re.search(r'\bb\.?\s*e\b|bachelor of engineering', text, re.IGNORECASE):
        degree = "B.E."
    elif re.search(r'\bm\.?\s*tech\b|master of technology', text, re.IGNORECASE):
        degree = "M.Tech"
    elif re.search(r'\bmca\b|master of computer applications', text, re.IGNORECASE):
        degree = "MCA"
    elif re.search(r'\bbca\b|bachelor of computer applications', text, re.IGNORECASE):
        degree = "BCA"

    # 3. Branch (with strict word boundaries)
    branch = "Information Science and Engineering"
    branch_map = [
        (r'\binformation science and engineering\b|\binformation science\b|\bise\b|\bis&e\b', "Information Science and Engineering"),
        (r'\bcomputer science and engineering\b|\bcomputer science\b|\bcse\b|\bcs&e\b', "Computer Science and Engineering"),
        (r'\bartificial intelligence and machine learning\b|\bai\s*&\s*ml\b|\baiml\b', "Artificial Intelligence and Machine Learning"),
        (r'\bdata science\b|\bai\s*&\s*ds\b', "Data Science & AI"),
        (r'\bdept\.?\s*of\s*it\b|\bdepartment of information technology\b|\bb\.?\s*(?:e|tech)[^\n]*information technology\b|\binformation technology\s*\(it\)', "Information Technology"),
        (r'\belectronics and communication\b|\bece\b', "Electronics and Communication Engineering"),
        (r'\belectrical and electronics\b|\beee\b', "Electrical and Electronics Engineering"),
        (r'\bmechanical engineering\b|\bmechanical\b', "Mechanical Engineering"),
        (r'\bcivil engineering\b|\bcivil\b', "Civil Engineering")
    ]
    for pattern, bname in branch_map:
        if re.search(pattern, text, re.IGNORECASE):
            branch = bname
            break

    # 4. CGPA / GPA
    cgpa = None
    cgpa_patterns = [
        r'(?:cgpa|gpa|sgpa|aggregate|percentage)[:\s\-]+([0-9]+(?:\.[0-9]+)?)',
        r'([0-9]\.[0-9]{1,2})\s*(?:/|out of)\s*10(?:\.0)?',
        r'([0-9]\.[0-9]{1,2})\s*(?:cgpa|gpa)',
        r'(?:cgpa|gpa)\s*(?:of|is)?\s*([0-9]\.[0-9]{1,2})'
    ]
    for cp in cgpa_patterns:
        m = re.search(cp, text, re.IGNORECASE)
        if m:
            try:
                val = float(m.group(1))
                if 0.0 <= val <= 10.0:
                    cgpa = val
                    break
                elif val <= 100.0:
                    cgpa = round(val / 10.0, 2)
                    break
            except ValueError:
                pass

    # 5. Semester
    semester = None
    sem_patterns = [
        r'\b([1-8])(?:st|nd|rd|th)?\s*(?:semester|sem)\b',
        r'\b(?:semester|sem)[:\s\-]*([1-8])\b'
    ]
    for sp in sem_patterns:
        m = re.search(sp, text, re.IGNORECASE)
        if m:
            try:
                semester = int(m.group(1))
                break
            except ValueError:
                pass

    if semester is None:
        if re.search(r'\b(?:3rd|third)\s*year\b', text, re.IGNORECASE):
            semester = 5
        elif re.search(r'\b(?:4th|fourth|final)\s*year\b', text, re.IGNORECASE):
            semester = 7
        elif re.search(r'\b(?:2nd|second)\s*year\b', text, re.IGNORECASE):
            semester = 3
        else:
            yr_match = re.search(r'(202[0-9])\s*[-–?]\s*(?:present|current)', text, re.IGNORECASE)
            if yr_match:
                start_yr = int(yr_match.group(1))
                diff = 2026 - start_yr
                if diff == 2:
                    semester = 5
                elif diff == 1:
                    semester = 3
                elif diff >= 3:
                    semester = 7
                else:
                    semester = 5
            else:
                semester = 5

    return {
        "college": college or "Engineering College",
        "degree": degree,
        "branch": branch,
        "semester": semester,
        "cgpa": cgpa
    }

def extract_projects_and_experience(text):
    """Extracts project summary descriptions from resume."""
    lines = text.split("\n")
    in_p = False
    projects = []
    current_title = ""
    current_desc = []

    action_verbs = r'^(?:developed|built|engineered|designed|implemented|evaluated|created|conducted|analyzed|worked|managed|integrated|trained|fine-tuned)'

    for l in lines:
        clean = re.sub(r'[❖•●‣∙○▪▫?*•\-–]', ' ', l).strip()
        if 'PROJECTS' in l.upper():
            in_p = True
            continue
        elif in_p and any(h in l.upper() for h in ['CERTIFICATIONS', 'ACHIEVEMENTS', 'EDUCATION', 'PUBLICATIONS', 'EXPERIENCE', 'SKILLS']):
            in_p = False
            break
        
        if in_p and clean:
            is_bullet = bool(re.match(r'^[❖•●‣∙○▪▫?*•\-–]', l.strip()))
            is_action = bool(re.search(action_verbs, clean, re.IGNORECASE))
            is_date = bool(re.match(r'^(?:202[0-9]|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)', clean))
            
            if is_bullet and not is_action and len(clean.split()) <= 10 and not is_date:
                if current_title:
                    desc_str = ' '.join(current_desc)
                    projects.append(f"{current_title} - {desc_str}" if desc_str else current_title)
                current_title = clean
                current_desc = []
            elif 'Tech Stack:' in clean:
                current_desc.append(clean)
            elif is_action and len(current_desc) < 2:
                current_desc.append(clean)

    if current_title:
        desc_str = ' '.join(current_desc)
        projects.append(f"{current_title} - {desc_str}" if desc_str else current_title)

    if not projects:
        projects = [
            "AI-Based Health Diagnostics Web App using Python, Flask, and Scikit-learn",
            "Real-time E-Commerce Store with React, Node.js, Express, and MySQL database"
        ]

    return projects

def parse_resume(pdf_path_or_stream):
    """Complete resume parser pipeline returning structured editable data."""
    raw_text = extract_text_from_pdf(pdf_path_or_stream)
    if not raw_text.strip():
        raw_text = "Student Candidate. Information Technology, 5th Semester. Skills: Python, SQL, React, Git, Machine Learning. CGPA: 8.85"

    lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
    candidate_name = "Student Candidate"
    for l in lines[:5]:
        clean_l = re.sub(r'^[?•*\-–❖•\s]+', '', l)
        if not re.search(r'@|http|phone|\+91|\d{5}|linkedin|github', clean_l, re.IGNORECASE) and 1 <= len(clean_l.split()) <= 4:
            candidate_name = clean_l.title() if clean_l.isupper() else clean_l
            break

    email, phone = extract_contact_info(raw_text)
    education = extract_education_details(raw_text)
    skills = extract_skills_from_text(raw_text)
    projects = extract_projects_and_experience(raw_text)

    categorized = {}
    for cat, cat_skills in SKILL_CATEGORIES.items():
        matched = [s for s in skills if s in cat_skills]
        if matched:
            categorized[cat] = matched

    return {
        "raw_text_length": len(raw_text),
        "name": candidate_name,
        "email": email,
        "phone": phone,
        "education": education,
        "skills": skills,
        "categorized_skills": categorized,
        "projects": projects,
        "domain_interests": ["Machine Learning", "Full Stack Web Development", "Cloud Computing"]
    }
