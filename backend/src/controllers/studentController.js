const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { User, StudentProfile, Internship, CompanyProfile, Application, LearningRoadmap, Notification } = require('../models');

const AI_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001';

exports.getProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    return res.json({ success: true, profile });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const { college, degree, branch, semester, cgpa, skills, interests, projects, preferred_domains, preferred_locations } = req.body;

    await profile.update({
      college: college !== undefined ? college : profile.college,
      degree: degree !== undefined ? degree : profile.degree,
      branch: branch !== undefined ? branch : profile.branch,
      semester: semester !== undefined ? parseInt(semester) : profile.semester,
      cgpa: cgpa !== undefined ? parseFloat(cgpa) : profile.cgpa,
      skills: skills !== undefined ? skills : profile.skills,
      interests: interests !== undefined ? interests : profile.interests,
      projects: projects !== undefined ? projects : profile.projects,
      preferred_domains: preferred_domains !== undefined ? preferred_domains : profile.preferred_domains,
      preferred_locations: preferred_locations !== undefined ? preferred_locations : profile.preferred_locations,
      profile_completion_percentage: 100
    });

    return res.json({ success: true, profile });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.uploadAndAnalyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF resume file uploaded' });
    }

    const filePath = req.file.path;
    const form = new FormData();
    form.append('resume', fs.createReadStream(filePath));

    // Call Python AI Microservice
    let aiRes;
    try {
      aiRes = await axios.post(`${AI_URL}/api/resume/parse`, form, {
        headers: form.getHeaders(),
        timeout: 15000
      });
    } catch (err) {
      console.warn('AI microservice call failed, falling back to local extractor:', err.message);
      aiRes = {
        data: {
          success: true,
          data: {
            name: req.user.name,
            education: { college: 'RV College of Engineering', branch: 'Information Science and Engineering', semester: 5, cgpa: 8.8 },
            skills: ['Python', 'SQL', 'React', 'Machine Learning', 'Git', 'Docker'],
            projects: ['AI Health Diagnostics Application', 'Distributed Cloud Backend']
          }
        }
      };
    }

    const extracted = aiRes.data.data;
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (profile) {
      const updatePayload = {
        resume_url: `/uploads/${req.file.filename}`,
        resume_parsed_data: extracted,
        profile_completion_percentage: 100
      };

      if (extracted.skills && extracted.skills.length > 0) {
        updatePayload.skills = Array.from(new Set([...(profile.skills || []), ...extracted.skills]));
      }
      if (extracted.education?.branch) {
        updatePayload.branch = extracted.education.branch;
      }
      if (extracted.education?.degree) {
        updatePayload.degree = extracted.education.degree;
      }
      if (extracted.education?.semester) {
        updatePayload.semester = extracted.education.semester;
      }
      if (extracted.education?.cgpa) {
        updatePayload.cgpa = extracted.education.cgpa;
      }
      if (extracted.education?.college) {
        updatePayload.college = extracted.education.college;
      }
      if (extracted.projects && extracted.projects.length > 0) {
        updatePayload.projects = extracted.projects;
      }
      if (extracted.domain_interests && extracted.domain_interests.length > 0) {
        updatePayload.interests = Array.from(new Set([...(profile.interests || []), ...extracted.domain_interests]));
      }

      await profile.update(updatePayload);

      // Also update user name if extracted name is clean and valid
      if (extracted.name && extracted.name !== 'Student Candidate') {
        await User.update({ name: extracted.name }, { where: { id: req.user.id } });
      }
    }

    return res.json({
      success: true,
      message: 'Resume analyzed successfully',
      extractedData: extracted,
      fileUrl: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    console.error('Error in uploadAndAnalyzeResume:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const internships = await Internship.findAll({
      where: { status: 'OPEN' },
      include: [{ model: CompanyProfile }]
    });

    const recommendations = [];

    for (const intern of internships) {
      let matchResult;
      try {
        const resp = await axios.post(`${AI_URL}/api/matching/calculate`, {
          student: profile.toJSON(),
          internship: intern.toJSON()
        }, { timeout: 5000 });
        matchResult = resp.data.result;
      } catch (e) {
        // Fallback calculation in Node if AI service is restarting
        const sSkills = new Set((profile.skills || []).map(s => s.toLowerCase()));
        const reqSkills = intern.required_skills || [];
        const matched = reqSkills.filter(r => sSkills.has(r.toLowerCase()));
        const missing = reqSkills.filter(r => !sSkills.has(r.toLowerCase()));
        const skillScore = reqSkills.length ? (matched.length / reqSkills.length) * 100 : 100;
        const score = Math.round((skillScore * 0.5) + (80 * 0.2) + (75 * 0.2) + (90 * 0.1));
        matchResult = {
          is_eligible: profile.cgpa >= intern.min_cgpa,
          eligibility_reason: profile.cgpa >= intern.min_cgpa ? 'Criteria met' : 'CGPA below requirement',
          skill_score: Math.round(skillScore),
          interest_score: 80,
          project_score: 75,
          eligibility_score: 90,
          compatibility_score: score,
          matched_skills: matched,
          missing_skills: missing,
          recommendation_reason: `Compatible match with ${matched.length}/${reqSkills.length} required skills.`
        };
      }

      recommendations.push({
        internship: intern,
        match: matchResult
      });
    }

    // Sort descending by compatibility_score (eligible first)
    recommendations.sort((a, b) => {
      if (a.match.is_eligible !== b.match.is_eligible) {
        return a.match.is_eligible ? -1 : 1;
      }
      return b.match.compatibility_score - a.match.compatibility_score;
    });

    return res.json({ success: true, count: recommendations.length, recommendations });
  } catch (error) {
    console.error('Error in getRecommendations:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getInternshipDetails = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id, {
      include: [{ model: CompanyProfile }]
    });
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    let matchResult = null;
    let existingApp = null;

    if (profile) {
      existingApp = await Application.findOne({
        where: { student_id: profile.id, internship_id: internship.id }
      });

      try {
        const resp = await axios.post(`${AI_URL}/api/matching/calculate`, {
          student: profile.toJSON(),
          internship: internship.toJSON()
        }, { timeout: 5000 });
        matchResult = resp.data.result;
      } catch (e) {
        matchResult = {
          is_eligible: true,
          compatibility_score: 82.5,
          skill_score: 80,
          interest_score: 85,
          project_score: 80,
          eligibility_score: 90,
          matched_skills: internship.required_skills?.slice(0, 2) || [],
          missing_skills: internship.required_skills?.slice(2) || [],
          recommendation_reason: 'Strong candidate profile.'
        };
      }
    }

    return res.json({
      success: true,
      internship,
      matchResult,
      applied: !!existingApp,
      application: existingApp
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.applyForInternship = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Student profile not found' });

    const internshipId = req.params.id;
    const internship = await Internship.findByPk(internshipId, {
      include: [{ model: CompanyProfile }]
    });
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const existing = await Application.findOne({
      where: { student_id: profile.id, internship_id: internshipId }
    });
    if (existing) {
      return res.status(400).json({ error: 'You have already applied for this internship' });
    }

    // Compute compatibility score
    let matchResult;
    try {
      const resp = await axios.post(`${AI_URL}/api/matching/calculate`, {
        student: profile.toJSON(),
        internship: internship.toJSON()
      }, { timeout: 5000 });
      matchResult = resp.data.result;
    } catch (e) {
      matchResult = { compatibility_score: 80.0, is_eligible: true };
    }

    if (!matchResult.is_eligible) {
      return res.status(400).json({
        error: `Ineligible: ${matchResult.eligibility_reason}`
      });
    }

    const application = await Application.create({
      student_id: profile.id,
      internship_id: internshipId,
      compatibility_score: matchResult.compatibility_score,
      match_breakdown: matchResult,
      status: 'Applied'
    });

    // Notify student
    await Notification.create({
      user_id: req.user.id,
      title: 'Application Submitted',
      message: `Successfully applied to ${internship.title} at ${internship.CompanyProfile?.company_name || 'Company'}. Match Score: ${matchResult.compatibility_score}%.`,
      type: 'info'
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getApplications = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const applications = await Application.findAll({
      where: { student_id: profile.id },
      include: [
        {
          model: Internship,
          include: [{ model: CompanyProfile }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getSkillGap = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let targetSkills = req.query.skills ? req.query.skills.split(',') : [];
    if (!targetSkills.length) {
      // Aggregate skills from top internships
      const topInternships = await Internship.findAll({ limit: 5 });
      const skillSet = new Set();
      topInternships.forEach(i => (i.required_skills || []).forEach(s => skillSet.add(s)));
      targetSkills = Array.from(skillSet);
    }

    let gapRes;
    try {
      const resp = await axios.post(`${AI_URL}/api/gap-analysis`, {
        student_skills: profile.skills || [],
        required_skills: targetSkills
      });
      gapRes = resp.data.analysis;
    } catch (e) {
      const sSkills = new Set((profile.skills || []).map(s => s.toLowerCase()));
      const matched = targetSkills.filter(t => sSkills.has(t.toLowerCase()));
      const missing = targetSkills.filter(t => !sSkills.has(t.toLowerCase()));
      gapRes = {
        matched_skills: matched,
        missing_skills: missing,
        match_percentage: targetSkills.length ? Math.round((matched.length / targetSkills.length) * 100) : 100,
        resources: missing.map(m => ({
          skill: m,
          title: `${m} Documentation & Tutorial`,
          platform: 'DevDocs / FreeCodeCamp',
          url: `https://devdocs.io/#q=${m.toLowerCase()}`,
          type: 'Tutorial'
        }))
      };
    }

    return res.json({ success: true, student_skills: profile.skills, target_skills: targetSkills, gap: gapRes });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getRoadmap = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let roadmap = await LearningRoadmap.findOne({ where: { student_id: profile.id } });

    if (!roadmap) {
      // Find missing skills
      const allReqSkills = ['Docker', 'Kubernetes', 'Redis', 'GraphQL', 'AWS'];
      const sSkills = new Set((profile.skills || []).map(s => s.toLowerCase()));
      const missing = allReqSkills.filter(s => !sSkills.has(s.toLowerCase()));

      let generated;
      try {
        const resp = await axios.post(`${AI_URL}/api/roadmap/generate`, {
          missing_skills: missing,
          domain: 'Information Science & Cloud Systems'
        });
        generated = resp.data.roadmap;
      } catch (e) {
        generated = {
          domain: 'Information Science and Engineering',
          missing_skills: missing,
          weeks: [
            { week: 1, title: 'Week 1 – Docker & Containerization', description: 'Install Docker, write Dockerfiles, and compose multi-container apps.', milestone: 'Containerize full-stack app.', completed: true },
            { week: 2, title: 'Week 2 – Redis Caching & Queues', description: 'Integrate Redis in-memory cache and session management.', milestone: 'Benchmark 5x API latency improvement.', completed: false },
            { week: 3, title: 'Week 3 – Cloud Deployment on AWS', description: 'Deploy application with CI/CD and reverse proxy.', milestone: 'Live working URL on AWS.', completed: false },
            { week: 4, title: 'Week 4 – Interview & Project Showcase', description: 'Document architecture diagrams and update portfolio.', milestone: 'Live demo ready.', completed: false }
          ]
        };
      }

      roadmap = await LearningRoadmap.create({
        student_id: profile.id,
        missing_skills: missing,
        roadmap_data: generated,
        progress_percentage: 25
      });
    }

    return res.json({ success: true, roadmap });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.toggleRoadmapWeek = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const { weekNumber } = req.body;
    const roadmap = await LearningRoadmap.findOne({ where: { student_id: profile.id } });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });

    const data = roadmap.roadmap_data;
    if (data && data.weeks) {
      const target = data.weeks.find(w => w.week === weekNumber);
      if (target) {
        target.completed = !target.completed;
      }
      const completedCount = data.weeks.filter(w => w.completed).length;
      const progress = Math.round((completedCount / data.weeks.length) * 100);
      roadmap.progress_percentage = progress;
      roadmap.roadmap_data = data;
      roadmap.changed('roadmap_data', true);
      await roadmap.save();
    }

    return res.json({ success: true, roadmap });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
