"""
Flask REST API for InternMatch AI Microservice
Endpoints:
- /health
- /api/resume/parse (PDF extraction)
- /api/matching/calculate (4-factor score)
- /api/matching/batch-rank
- /api/gap-analysis
- /api/roadmap/generate
- /api/allocation/optimize
"""
import os
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
from resume_parser import parse_resume
from matching_engine import calculate_compatibility_score, rank_candidates_for_internship
from gap_analyzer import analyze_skill_gap, generate_personalized_roadmap
from allocation_engine import optimize_allocation

app = Flask(__name__)
CORS(app)

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "InternMatch AI Microservice",
        "engine_version": "1.0.0"
    })

@app.route("/api/resume/parse", methods=["POST"])
def parse_resume_endpoint():
    """Accepts PDF file upload or raw bytes and extracts structured student data."""
    if "resume" in request.files:
        file = request.files["resume"]
        if file.filename == "":
            return jsonify({"error": "No selected file"}), 400
        pdf_bytes = file.read()
        extracted = parse_resume(pdf_bytes)
        return jsonify({"success": True, "data": extracted})
    
    # Or raw text in JSON body
    data = request.get_json(silent=True) or {}
    if "text" in data:
        # Synthetic parse from raw text
        from resume_parser import extract_skills_from_text, extract_education_details, extract_contact_info, extract_projects_and_experience
        text = data["text"]
        email, phone = extract_contact_info(text)
        education = extract_education_details(text)
        skills = extract_skills_from_text(text)
        projects = extract_projects_and_experience(text)
        return jsonify({
            "success": True,
            "data": {
                "name": data.get("name", "Student Candidate"),
                "email": email or data.get("email", ""),
                "phone": phone,
                "education": education,
                "skills": skills,
                "projects": projects,
                "domain_interests": ["Machine Learning", "Full Stack Development"]
            }
        })

    return jsonify({"error": "Please provide a PDF file or text"}), 400

@app.route("/api/matching/calculate", methods=["POST"])
def calculate_match():
    """Calculates 4-factor compatibility score for student and internship."""
    body = request.get_json() or {}
    student = body.get("student")
    internship = body.get("internship")

    if not student or not internship:
        return jsonify({"error": "Missing student or internship payload"}), 400

    result = calculate_compatibility_score(student, internship)
    return jsonify({"success": True, "result": result})

@app.route("/api/matching/batch-rank", methods=["POST"])
def batch_rank():
    """Ranks candidates for an internship."""
    body = request.get_json() or {}
    candidates = body.get("candidates", [])
    internship = body.get("internship", {})

    ranked = rank_candidates_for_internship(candidates, internship)
    return jsonify({"success": True, "ranked_candidates": ranked})


@app.route("/api/matching/recommend-all", methods=["POST"])
def recommend_all():
    """Batch calculates 4-factor compatibility across all internships for one student."""
    body = request.get_json() or {}
    student = body.get("student")
    internships = body.get("internships", [])

    if not student:
        return jsonify({"error": "Missing student payload"}), 400

    results = []
    for intern in internships:
        results.append({
            "internship_id": intern.get("id"),
            "result": calculate_compatibility_score(student, intern)
        })

    return jsonify({"success": True, "results": results})

@app.route("/api/gap-analysis", methods=["POST"])
def gap_analysis():
    """Performs skill gap analysis."""
    body = request.get_json() or {}
    student_skills = body.get("student_skills", [])
    required_skills = body.get("required_skills", [])

    analysis = analyze_skill_gap(student_skills, required_skills)
    return jsonify({"success": True, "analysis": analysis})

@app.route("/api/roadmap/generate", methods=["POST"])
def generate_roadmap():
    """Generates personalized 4-week learning roadmap."""
    body = request.get_json() or {}
    missing_skills = body.get("missing_skills", [])
    domain = body.get("domain", "Information Science and Engineering")

    roadmap = generate_personalized_roadmap(missing_skills, domain)
    return jsonify({"success": True, "roadmap": roadmap})

@app.route("/api/allocation/optimize", methods=["POST"])
def run_allocation():
    """Runs seat-constrained allocation algorithm."""
    body = request.get_json() or {}
    internship = body.get("internship", {})
    candidates = body.get("candidates", [])
    existing_allocations = body.get("existing_allocations", [])

    allocation_result = optimize_allocation(internship, candidates, existing_allocations)
    return jsonify({"success": True, "allocation": allocation_result})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print(f"InternMatch AI Engine running on port {port}")
    app.run(host="0.0.0.0", port=port, debug=False)
