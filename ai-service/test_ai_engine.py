"""
Unit Tests for InternMatch AI Matching & Allocation Engine
"""
import sys
from matching_engine import calculate_compatibility_score
from allocation_engine import optimize_allocation
from gap_analyzer import analyze_skill_gap, generate_personalized_roadmap

def test_matching_formula():
    print("Testing 4-factor matching formula...")
    student = {
        "skills": ["Python", "SQL", "Machine Learning"],
        "interests": ["Machine Learning", "Data Science"],
        "projects": ["Built an end-to-end Machine Learning classifier in Python with SQL database."],
        "branch": "Information Science and Engineering",
        "cgpa": 8.5,
        "semester": 5
    }
    internship = {
        "title": "Machine Learning Intern",
        "domain": "Machine Learning",
        "description": "Looking for ML intern skilled in Python, SQL, and Machine Learning to build classifiers.",
        "required_skills": ["Python", "SQL", "Machine Learning", "Git"],
        "min_cgpa": 7.5,
        "eligible_branches": ["Information Science and Engineering", "Computer Science"],
        "min_semester": 5
    }
    result = calculate_compatibility_score(student, internship)
    assert result["is_eligible"] == True
    # 3/4 skills matched -> 75%
    assert result["skill_score"] == 75.0
    print(f"Match result: {result}")
    print("Formula test PASSED!")

def test_hard_eligibility_filter():
    print("Testing hard eligibility filter for below-minimum CGPA...")
    student = {
        "skills": ["Python", "React"],
        "cgpa": 6.5,
        "branch": "Information Science and Engineering",
        "semester": 5
    }
    internship = {
        "title": "Full Stack Intern",
        "required_skills": ["Python", "React"],
        "min_cgpa": 7.5,
        "eligible_branches": ["Information Science and Engineering"],
        "min_semester": 5
    }
    result = calculate_compatibility_score(student, internship)
    assert result["is_eligible"] == False
    assert result["eligibility_score"] == 0.0
    print(f"Hard filter properly rejected student: {result['eligibility_reason']}")
    print("Hard filter test PASSED!")

def test_allocation_seat_limits():
    print("Testing seat-constrained allocation engine...")
    internship = {
        "id": 1,
        "title": "AI Intern",
        "seats": 2,
        "min_cgpa": 7.0
    }
    candidates = [
        {"id": 101, "name": "Prajwal", "compatibility_score": 92.5, "preference_rank": 1, "is_eligible": True},
        {"id": 102, "name": "Sneha", "compatibility_score": 88.0, "preference_rank": 1, "is_eligible": True},
        {"id": 103, "name": "Rohan", "compatibility_score": 84.0, "preference_rank": 1, "is_eligible": True},
        {"id": 104, "name": "Ineligible Cand", "compatibility_score": 95.0, "preference_rank": 1, "is_eligible": False}
    ]
    res = optimize_allocation(internship, candidates)
    assert res["allocated_count"] == 2
    assert len(res["suggested_allocations"]) == 2
    assert len(res["waitlist"]) == 1
    assert len(res["ineligible"]) == 1
    allocated_names = [a["candidate_name"] for a in res["suggested_allocations"]]
    assert allocated_names == ["Prajwal", "Sneha"]
    print(f"Allocated candidates: {allocated_names}")
    print("Allocation seat limit test PASSED!")

if __name__ == "__main__":
    test_matching_formula()
    test_hard_eligibility_filter()
    test_allocation_seat_limits()
    print("ALL AI ENGINE UNIT TESTS PASSED SUCCESSFULLY!")
