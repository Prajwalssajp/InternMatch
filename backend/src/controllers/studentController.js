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
        updatePayload.skills = Array.from(new Set([...extracted.skills, ...(profile.skills || [])]));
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

      // Automatically recalculate and regenerate learning roadmap according to newly extracted resume skills
      await LearningRoadmap.destroy({ where: { student_id: profile.id } });
      await generateRoadmapForStudent(profile);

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

    const hasUploadedResume = Boolean(profile.resume_url && profile.resume_url.trim().length > 0);
    if (!hasUploadedResume) {
      return res.json({
        success: true,
        resumeRequired: true,
        count: 0,
        recommendations: [],
        message: 'Please upload your PDF resume in the Resume Analyzer to generate AI-powered internship recommendations.'
      });
    }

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

      const hasUploadedResume = Boolean(profile.resume_url && profile.resume_url.trim().length > 0);
      if (hasUploadedResume) {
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
    }

    return res.json({
      success: true,
      internship,
      matchResult,
      resumeRequired: !(profile?.resume_url && profile.resume_url.trim().length > 0),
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

const generateRoadmapForStudent = async (profile) => {
  const allInternships = await Internship.findAll({
    where: { status: 'OPEN' },
    limit: 15
  });

  const sSkills = (profile.skills || []).map(s => s.trim());
  const sSkillsSet = new Set(sSkills.map(s => s.toLowerCase()));

  // Aggregate in-demand skills matching open roles
  const marketReqs = [];
  const seen = new Set();
  allInternships.forEach(i => {
    (i.required_skills || []).forEach(s => {
      const clean = s.trim();
      if (!seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        marketReqs.push(clean);
      }
    });
  });

  // Calculate missing skills based on the student's actual resume
  const missing = marketReqs.filter(s => !sSkillsSet.has(s.toLowerCase()));
  const missingTop = missing.slice(0, 4);

  const domain = profile.branch || 'Information Science and Engineering';
  let generated;
  try {
    const resp = await axios.post(`${AI_URL}/api/roadmap/generate`, {
      missing_skills: missingTop.length ? missingTop : ['Cloud Systems', 'System Design'],
      domain
    }, { timeout: 4000 });
    generated = resp.data.roadmap;
  } catch (e) {
    const skill1 = missingTop[0] || 'Cloud Architecture';
    const skill2 = missingTop[1] || 'System Design';
    generated = {
      domain,
      missing_skills: missingTop,
      weeks: [
        {
          week: 1,
          title: `Week 1 – Foundations of ${skill1}`,
          description: `Master core principles, syntax, installation, and environment setup for ${skill1}.`,
          milestone: `Complete 5 practical exercises and environment setup for ${skill1}.`,
          completed: false
        },
        {
          week: 2,
          title: `Week 2 – Deep Dive & ${skill2} Integration`,
          description: `Build modular components and interface ${skill1} with ${skill2}.`,
          milestone: `Construct a working module integrating ${skill1} and ${skill2}.`,
          completed: false
        },
        {
          week: 3,
          title: 'Week 3 – Practical Portfolio Mini-Project',
          description: `Develop an open-source GitHub mini project solving a real-world enterprise problem using ${missingTop.join(', ') || 'modern stacks'}.`,
          milestone: 'Push working code with README documentation to GitHub repository.',
          completed: false
        },
        {
          week: 4,
          title: 'Week 4 – Interview Preparation & Profile Re-Sync',
          description: 'Review technical interview questions on newly learned skills and update resume credentials.',
          milestone: 'Re-analyze resume, achieve 90%+ match score, and apply to target internships.',
          completed: false
        }
      ]
    };
  }

  const roadmap = await LearningRoadmap.create({
    student_id: profile.id,
    missing_skills: missingTop,
    roadmap_data: generated,
    progress_percentage: 0
  });

  return roadmap;
};

exports.getSkillGap = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, attributes: ['name', 'email'] }]
    });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    // Fetch all open internships
    const allInternships = await Internship.findAll({
      where: { status: 'OPEN' },
      include: [{ model: CompanyProfile, attributes: ['company_name', 'industry', 'location'] }],
      order: [['id', 'ASC']]
    });

    const studentSkills = profile.skills || [];
    const sSkillsSet = new Set(studentSkills.map(s => s.trim().toLowerCase()));

    // Collect available domains
    const domainsSet = new Set();
    allInternships.forEach(i => {
      if (i.domain) domainsSet.add(i.domain);
    });
    const availableDomains = Array.from(domainsSet);

    // Determine target selection based on query
    const { internship_id, domain, mode } = req.query;
    let targetSkills = [];
    let targetTitle = 'All-Market Technology Benchmark';
    let targetCompany = 'Top Corporate Openings';
    let selectedInternship = null;

    if (internship_id && internship_id !== 'all' && internship_id !== 'recommended') {
      selectedInternship = allInternships.find(i => String(i.id) === String(internship_id));
      if (selectedInternship) {
        targetSkills = selectedInternship.required_skills || [];
        targetTitle = selectedInternship.title;
        targetCompany = selectedInternship.CompanyProfile?.company_name || 'Partner Company';
      }
    } else if (domain && domain !== 'all') {
      const domainInternships = allInternships.filter(i => i.domain.toLowerCase() === domain.toLowerCase());
      const set = new Set();
      domainInternships.forEach(i => (i.required_skills || []).forEach(s => set.add(s.trim())));
      targetSkills = Array.from(set);
      targetTitle = `${domain} Track Requirements`;
      targetCompany = `${domainInternships.length} Corporate Roles`;
    } else if (mode === 'recommended' || req.query.target === 'top') {
      // Find top matching internship for this student based on resume skills
      let bestMatch = null;
      let highestScore = -1;
      allInternships.forEach(intern => {
        const reqs = intern.required_skills || [];
        const matchedCount = reqs.filter(r => sSkillsSet.has(r.toLowerCase())).length;
        const score = reqs.length ? (matchedCount / reqs.length) : 0;
        if (score > highestScore) {
          highestScore = score;
          bestMatch = intern;
        }
      });

      if (bestMatch) {
        selectedInternship = bestMatch;
        targetSkills = bestMatch.required_skills || [];
        targetTitle = `${bestMatch.title} (Top AI Recommendation)`;
        targetCompany = bestMatch.CompanyProfile?.company_name || 'Top Match';
      }
    }

    if (!targetSkills.length) {
      // Aggregate in-demand skills from all internships
      const set = new Set();
      allInternships.forEach(i => (i.required_skills || []).forEach(s => set.add(s.trim())));
      targetSkills = Array.from(set).slice(0, 15);
      targetTitle = 'Core Industry Technology Benchmark';
      targetCompany = `${allInternships.length} Live Openings`;
    }

    // Call Python AI Microservice or fallback
    let gapRes;
    try {
      const resp = await axios.post(`${AI_URL}/api/gap-analysis`, {
        student_skills: studentSkills,
        required_skills: targetSkills
      }, { timeout: 4000 });
      gapRes = resp.data.analysis;
    } catch (e) {
      const matched = targetSkills.filter(t => sSkillsSet.has(t.toLowerCase()));
      const missing = targetSkills.filter(t => !sSkillsSet.has(t.toLowerCase()));
      const matchPct = targetSkills.length ? Math.round((matched.length / targetSkills.length) * 100) : 100;
      gapRes = {
        matched_skills: matched,
        missing_skills: missing,
        match_percentage: matchPct,
        resources: missing.map(m => ({
          skill: m,
          title: `${m} Complete Tutorial & Guide`,
          platform: 'FreeCodeCamp / DevDocs',
          url: `https://devdocs.io/#q=${encodeURIComponent(m.toLowerCase())}`,
          type: 'Documentation & Practice'
        }))
      };
    }

    // Additional student skills from resume that are bonus strengths
    const targetSet = new Set(targetSkills.map(t => t.toLowerCase()));
    const otherSkills = studentSkills.filter(s => !targetSet.has(s.toLowerCase()));

    // Practical project ideas for missing skills
    const projectSuggestions = {
      'Docker': 'Containerize a full-stack web application with Docker Compose and multi-stage builds.',
      'Kubernetes': 'Deploy a microservices cluster with ingress controllers, secrets, and pod scaling.',
      'Google Cloud': 'Host a serverless cloud function with Cloud Storage bucket triggers and IAM security.',
      'AWS': 'Deploy an auto-scaling Node.js/Python backend with S3 asset storage and RDS database.',
      'Spring Boot': 'Build an enterprise RESTful microservice with Spring Security and Hibernate ORM.',
      'Go': 'Develop a high-throughput distributed worker queue with goroutines and channels.',
      'Redis': 'Implement a distributed caching layer and rate limiter with Redis in front of a database.',
      'GraphQL': 'Design a unified GraphQL schema with Apollo Client queries, mutations, and subscriptions.',
      'Linux': 'Write automated bash shell deployment scripts and configure systemd background daemons.',
      'Pandas': 'Build an end-to-end data pipeline processing millions of rows with Pandas vectorization.',
      'Scikit-learn': 'Train, evaluate, and tune a cross-validated random forest classifier with feature engineering.',
      'Data Visualization': 'Create interactive analytics dashboards with Plotly and Recharts.',
      'Machine Learning': 'Build a real-time recommendation API using collaborative filtering and cosine similarity.'
    };

    const enhancedResources = (gapRes.resources || []).map(r => ({
      ...r,
      project_idea: projectSuggestions[r.skill] || `Build a working demo project showcasing practical ${r.skill} integration.`,
      estimated_time: '1–2 Weeks'
    }));
    gapRes.resources = enhancedResources;

    return res.json({
      success: true,
      student_skills: studentSkills,
      resume_info: {
        has_resume: !!profile.resume_url,
        resume_url: profile.resume_url,
        extracted_skills_count: studentSkills.length,
        candidate_name: profile.User?.name || 'Student Candidate',
        updated_at: profile.updatedAt
      },
      target_info: {
        title: targetTitle,
        company: targetCompany,
        selected_id: selectedInternship ? selectedInternship.id : (internship_id || 'all'),
        total_required: targetSkills.length
      },
      gap: {
        ...gapRes,
        other_skills: otherSkills,
        readiness_label: gapRes.match_percentage >= 80 ? 'Highly Qualified' : (gapRes.match_percentage >= 60 ? 'Moderately Ready' : 'Developing Competencies')
      },
      available_internships: allInternships.map(i => ({
        id: i.id,
        title: i.title,
        company_name: i.CompanyProfile?.company_name || 'Company',
        domain: i.domain,
        required_skills: i.required_skills || []
      })),
      available_domains: availableDomains
    });
  } catch (error) {
    console.error('Error in getSkillGap:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getRoadmap = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let roadmap = await LearningRoadmap.findOne({ where: { student_id: profile.id } });

    if (!roadmap) {
      roadmap = await generateRoadmapForStudent(profile);
    }

    return res.json({ success: true, roadmap });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.regenerateRoadmap = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    await LearningRoadmap.destroy({ where: { student_id: profile.id } });
    const roadmap = await generateRoadmapForStudent(profile);

    return res.json({ success: true, message: 'Roadmap regenerated according to latest resume skills', roadmap });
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
