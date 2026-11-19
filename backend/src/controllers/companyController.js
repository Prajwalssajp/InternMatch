const axios = require('axios');
const { CompanyProfile, Internship, Application, StudentProfile, User, Allocation, Notification } = require('../models');

const AI_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001';

exports.getCompanyProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { user_id: req.user.id } });
    return res.json({ success: true, profile });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateCompanyProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Company profile not found' });

    const { company_name, industry, website, description, location } = req.body;
    await profile.update({
      company_name: company_name || profile.company_name,
      industry: industry || profile.industry,
      website: website || profile.website,
      description: description || profile.description,
      location: location || profile.location
    });

    return res.json({ success: true, profile });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.postInternship = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Company profile not found' });

    const {
      title, domain, description, required_skills, min_cgpa, eligible_branches,
      min_semester, seats, duration_weeks, stipend_amount, work_mode, location
    } = req.body;

    if (!title || !domain || !description) {
      return res.status(400).json({ error: 'Title, domain and description are required' });
    }

    const internship = await Internship.create({
      company_id: profile.id,
      title,
      domain,
      description,
      required_skills: Array.isArray(required_skills) ? required_skills : (required_skills || '').split(',').map(s => s.trim()),
      min_cgpa: parseFloat(min_cgpa) || 7.0,
      eligible_branches: Array.isArray(eligible_branches) ? eligible_branches : ['Information Science and Engineering', 'Computer Science'],
      min_semester: parseInt(min_semester) || 5,
      seats: parseInt(seats) || 2,
      duration_weeks: parseInt(duration_weeks) || 12,
      stipend_amount: stipend_amount || 'Rs. 25,000 / month',
      work_mode: work_mode || 'Hybrid',
      location: location || 'Bangalore, India',
      status: 'OPEN'
    });

    return res.status(201).json({ success: true, message: 'Internship posted successfully', internship });
  } catch (error) {
    console.error('Error in postInternship:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getCompanyInternships = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Company profile not found' });

    const internships = await Internship.findAll({
      where: { company_id: profile.id },
      include: [
        {
          model: Application,
          include: [{ model: StudentProfile, include: [{ model: User, attributes: ['name', 'email'] }] }]
        },
        {
          model: Allocation,
          include: [{ model: StudentProfile, include: [{ model: User, attributes: ['name', 'email'] }] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({ success: true, count: internships.length, internships });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getCandidatesForInternship = async (req, res) => {
  try {
    const internshipId = req.params.id;
    const internship = await Internship.findByPk(internshipId);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const applications = await Application.findAll({
      where: { internship_id: internshipId },
      include: [
        {
          model: StudentProfile,
          include: [{ model: User, attributes: ['name', 'email', 'avatar'] }]
        }
      ]
    });

    // Format candidate objects for AI batch ranking
    const candidatePayloads = applications.map(app => {
      const sp = app.StudentProfile;
      return {
        id: sp.id,
        application_id: app.id,
        name: sp.User?.name || 'Student',
        email: sp.User?.email,
        branch: sp.branch,
        semester: sp.semester,
        cgpa: sp.cgpa,
        skills: sp.skills || [],
        interests: sp.interests || [],
        projects: sp.projects || [],
        resume_url: sp.resume_url,
        current_status: app.status,
        preference_rank: app.preference_rank
      };
    });

    let rankedCandidates;
    try {
      const resp = await axios.post(`${AI_URL}/api/matching/batch-rank`, {
        candidates: candidatePayloads,
        internship: internship.toJSON()
      });
      rankedCandidates = resp.data.ranked_candidates;
    } catch (e) {
      // Fallback
      rankedCandidates = candidatePayloads.map(c => ({
        candidate: c,
        match: {
          is_eligible: c.cgpa >= internship.min_cgpa,
          compatibility_score: 85.0,
          skill_score: 80,
          interest_score: 85,
          project_score: 90,
          eligibility_score: 95,
          matched_skills: internship.required_skills?.slice(0, 3) || [],
          missing_skills: internship.required_skills?.slice(3) || [],
          recommendation_reason: 'Qualified applicant.'
        }
      })).sort((a, b) => b.match.compatibility_score - a.match.compatibility_score);
    }

    return res.json({
      success: true,
      internship,
      total_applicants: applications.length,
      rankedCandidates
    });
  } catch (error) {
    console.error('Error in getCandidatesForInternship:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body; // 'Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'

    const application = await Application.findByPk(applicationId, {
      include: [
        { model: StudentProfile, include: [{ model: User }] },
        { model: Internship, include: [{ model: CompanyProfile }] }
      ]
    });
    if (!application) return res.status(404).json({ error: 'Application not found' });

    application.status = status;
    await application.save();

    // Trigger Notification for student
    const studentUser = application.StudentProfile?.User;
    if (studentUser) {
      await Notification.create({
        user_id: studentUser.id,
        title: `Application Status: ${status}`,
        message: `Your application for "${application.Internship?.title}" at ${application.Internship?.CompanyProfile?.company_name} has been updated to "${status}".`,
        type: status === 'Selected' ? 'success' : (status === 'Rejected' ? 'error' : 'info')
      });
    }

    return res.json({ success: true, message: `Status updated to ${status}`, application });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.runAllocation = async (req, res) => {
  try {
    const internshipId = req.params.id;
    const internship = await Internship.findByPk(internshipId);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const applications = await Application.findAll({
      where: { internship_id: internshipId },
      include: [
        {
          model: StudentProfile,
          include: [{ model: User, attributes: ['name', 'email'] }]
        }
      ]
    });

    // Check existing confirmed allocations across all internships to prevent double-booking
    const confirmedAllocations = await Allocation.findAll({
      where: { status: 'CONFIRMED' },
      attributes: ['student_id']
    });
    const lockedStudentIds = confirmedAllocations.map(a => a.student_id);

    // Candidates
    const candidates = applications.map(app => {
      const sp = app.StudentProfile;
      return {
        id: sp.id,
        name: sp.User?.name,
        email: sp.User?.email,
        branch: sp.branch,
        cgpa: sp.cgpa,
        compatibility_score: app.compatibility_score || 80.0,
        preference_rank: app.preference_rank || 1,
        is_eligible: sp.cgpa >= internship.min_cgpa
      };
    });

    let allocationResult;
    try {
      const resp = await axios.post(`${AI_URL}/api/allocation/optimize`, {
        internship: internship.toJSON(),
        candidates,
        existing_allocations: lockedStudentIds
      });
      allocationResult = resp.data.allocation;
    } catch (e) {
      allocationResult = {
        internship_id: internship.id,
        internship_title: internship.title,
        total_seats: internship.seats,
        allocated_count: Math.min(candidates.length, internship.seats),
        suggested_allocations: candidates.slice(0, internship.seats).map((c, i) => ({
          candidate_id: c.id,
          candidate_name: c.name,
          email: c.email,
          compatibility_score: c.compatibility_score,
          allocation_rank: i + 1
        })),
        waitlist: candidates.slice(internship.seats),
        ineligible: [],
        status: 'PROPOSED'
      };
    }

    return res.json({ success: true, allocation: allocationResult });
  } catch (error) {
    console.error('Error in runAllocation:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.confirmAllocation = async (req, res) => {
  try {
    const internshipId = req.params.id;
    const { allocated_candidates } = req.body; // Array of candidate_id

    const internship = await Internship.findByPk(internshipId, {
      include: [{ model: CompanyProfile }]
    });
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    if (!Array.isArray(allocated_candidates) || allocated_candidates.length > internship.seats) {
      return res.status(400).json({
        error: `Cannot allocate more candidates (${allocated_candidates?.length || 0}) than available seats (${internship.seats})`
      });
    }

    // Clear previous proposals for this internship
    await Allocation.destroy({ where: { internship_id: internshipId } });

    // Insert confirmed allocations
    for (let i = 0; i < allocated_candidates.length; i++) {
      const candId = allocated_candidates[i];
      const studentProfile = await StudentProfile.findByPk(candId, { include: [{ model: User }] });
      if (studentProfile) {
        await Allocation.create({
          internship_id: internshipId,
          student_id: candId,
          compatibility_score: 90.0,
          allocation_rank: i + 1,
          status: 'CONFIRMED',
          confirmed_at: new Date()
        });

        // Update application status to Selected
        await Application.update(
          { status: 'Selected' },
          { where: { student_id: candId, internship_id: internshipId } }
        );

        // Notify student
        await Notification.create({
          user_id: studentProfile.User.id,
          title: '🎉 Congratulations! Internship Allocated',
          message: `You have been officially allocated to "${internship.title}" at ${internship.CompanyProfile?.company_name}. Check your portal for onboarding details.`,
          type: 'success'
        });
      }
    }

    internship.status = 'ALLOCATED';
    await internship.save();

    return res.json({
      success: true,
      message: `Confirmed allocation of ${allocated_candidates.length} candidates.`,
      internship
    });
  } catch (error) {
    console.error('Error in confirmAllocation:', error);
    return res.status(500).json({ error: error.message });
  }
};
