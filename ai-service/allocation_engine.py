"""
Internship Allocation Engine for InternMatch AI
Quota-constrained allocation optimizer:
- Enforces seat limits strictly
- Considers candidate compatibility scores, eligibility, and student preferences
- Ensures candidates are not over-allocated
- Generates proposed allocations for recruiter confirmation
"""

def optimize_allocation(internship, candidates, existing_allocations=None):
    """
    Optimizes candidate allocation for a given internship:
    internship: { id, title, seats, min_cgpa, eligible_branches, ... }
    candidates: list of { id, name, cgpa, branch, score, preference_rank, is_eligible }
    existing_allocations: list of candidate_ids already locked/confirmed in other internships
    """
    if existing_allocations is None:
        existing_allocations = set()
    else:
        existing_allocations = set(existing_allocations)

    available_seats = int(internship.get("seats", 1))
    
    # Filter candidates:
    # 1. Must be eligible
    # 2. Must not be already confirmed in a conflicting allocation
    eligible_candidates = []
    ineligible_candidates = []
    conflicted_candidates = []

    for c in candidates:
        cand_id = c.get("id") or c.get("student_id")
        if cand_id in existing_allocations:
            conflicted_candidates.append({
                "candidate": c,
                "reason": "Already confirmed in another internship."
            })
            continue

        if not c.get("is_eligible", True):
            ineligible_candidates.append({
                "candidate": c,
                "reason": c.get("eligibility_reason", "Does not meet minimum criteria.")
            })
            continue

        eligible_candidates.append(c)

    # Sort eligible candidates by:
    # Priority = Compatibility Score * 0.8 + (10 - preference_rank) * 2.0
    def candidate_sort_key(c):
        score = float(c.get("compatibility_score") or c.get("score") or 0.0)
        pref = int(c.get("preference_rank", 1))
        # Higher score is better, lower preference rank (1st choice) is better
        preference_boost = max(10 - pref, 0) * 1.5
        return score + preference_boost

    eligible_candidates.sort(key=candidate_sort_key, reverse=True)

    # Allocate up to available seats
    suggested_allocations = []
    waitlist = []

    for idx, cand in enumerate(eligible_candidates):
        item = {
            "candidate_id": cand.get("id") or cand.get("student_id"),
            "candidate_name": cand.get("name"),
            "email": cand.get("email"),
            "branch": cand.get("branch"),
            "cgpa": cand.get("cgpa"),
            "compatibility_score": cand.get("compatibility_score") or cand.get("score"),
            "preference_rank": cand.get("preference_rank", 1),
            "allocation_rank": idx + 1
        }
        if idx < available_seats:
            suggested_allocations.append(item)
        else:
            waitlist.append(item)

    return {
        "internship_id": internship.get("id"),
        "internship_title": internship.get("title"),
        "total_seats": available_seats,
        "allocated_count": len(suggested_allocations),
        "available_remaining": max(available_seats - len(suggested_allocations), 0),
        "suggested_allocations": suggested_allocations,
        "waitlist": waitlist,
        "ineligible": ineligible_candidates,
        "conflicts": conflicted_candidates,
        "status": "PROPOSED"
    }
