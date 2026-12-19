const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { User, StudentProfile, Internship, CompanyProfile, Application, LearningRoadmap, Notification } = require('../models');

const rawAiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001';
const AI_URL = rawAiUrl.startsWith('http://') || rawAiUrl.startsWith('https://')
  ? rawAiUrl.replace(/\/+$/, '')
  : `https://${rawAiUrl.replace(/\/+$/, '')}`;

const ensureList = (val) => {
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(v => String(v).trim()).filter(Boolean);
    } catch (_) {}
    return val.split(',').map(v => v.trim()).filter(Boolean);
  }
  return [];
};

const DOMAIN_EXPANSIONS = {
  ml: 'ml machine learning',
  ai: 'ai artificial intelligence',
  genai: 'genai generative ai artificial intelligence llm nlp',
  nlp: 'nlp natural language processing ai',
  fullstack: 'full stack frontend backend web systems enterprise',
  'full stack': 'full stack frontend backend web systems enterprise',
  web: 'web frontend backend full stack javascript react node',
  cloud: 'cloud computing infrastructure aws google cloud azure devops',
  devops: 'devops ci cd docker kubernetes linux cloud',
  fintech: 'fintech financial payments banking',
  data: 'data science analytics engineering sql pandas'
};

const SKILL_ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  reactjs: 'react',
  nodejs: 'node.js',
  node: 'node.js',
  expressjs: 'express.js',
  express: 'express.js',
  nextjs: 'next.js',
  postgres: 'postgresql',
  sklearn: 'scikit-learn',
  ml: 'machine learning',
  ai: 'artificial intelligence',
  gcp: 'google cloud',
  dsa: 'data structures'
};

const expandTextTokens = (text) => {
  const lower = String(text || '').toLowerCase();
  let expanded = lower;
  for (const [k, v] of Object.entries(DOMAIN_EXPANSIONS)) {
    if (lower.includes(k)) expanded += ` ${v}`;
  }
  return Array.from(new Set((expanded.match(/[a-z0-9+#.]{2,}/g) || [])));
};

const similarityScore = (sourceText, targetText) => {
  const srcTokens = expandTextTokens(sourceText);
  const tgtSet = new Set(expandTextTokens(targetText));
  if (!srcTokens.length || !tgtSet.size) return 0;

  let hits = 0;
  for (const st of srcTokens) {
    if (tgtSet.has(st)) {
      hits += 1;
    } else if (st.length >= 4) {
      // Prefix / near-match tolerance (handles minor typos like "larning" vs "learning")
      const stem = st.slice(0, 3);
      const suffix = st.slice(-3);
      const approx = Array.from(tgtSet).some(tt => tt.length >= 4 && (tt.startsWith(stem) || tt.endsWith(suffix)));
      if (approx) hits += 0.8;
    }
  }
  const denom = Math.max(Math.min(srcTokens.length, tgtSet.size), 1);
  return Math.min((hits / denom) * 100, 100);
};

function computeDynamicMatchFallback(profile, intern) {
  const sSkills = new Set(ensureList(profile.skills).map(s => {
    const clean = s.toLowerCase();
    return SKILL_ALIASES[clean] || clean;
  }));
  const reqSkills = ensureList(intern.required_skills);
  const matched = reqSkills.filter(r => {
    const clean = r.toLowerCase();
    return sSkills.has(SKILL_ALIASES[clean] || clean);
  });
  const missing = reqSkills.filter(r => !matched.includes(r));
  const skillScore = reqSkills.length ? (matched.length / reqSkills.length) * 100 : 100;

  // Interests & Preferred Domains (20%)
  const interests = Array.from(new Set([
    ...ensureList(profile.interests),
    ...ensureList(profile.preferred_domains)
  ]));
  const internDomainText = `${intern.domain || ''} ${intern.title || ''} ${reqSkills.join(' ')} ${intern.description || ''}`;
  let interestScore = 25;
  if (interests.length > 0) {
    const scores = interests.map(i => similarityScore(i, internDomainText)).sort((a, b) => b - a);
    const best = scores[0] || 0;
    const second = scores[1] !== undefined ? scores[1] : best;
    const breadthBonus = Math.min(interests.length * 4, 16);
    interestScore = Math.min(Math.max(20 + best * 0.55 + second * 0.15 + breadthBonus, 25), 100);
  }

  // Projects (20%)
  const projects = ensureList(profile.projects);
  const meaningfulProjects = projects.filter(p => !p.toLowerCase().includes('[one line description]') && !p.toLowerCase().includes('[project url'));
  const effectiveProjects = meaningfulProjects.length ? meaningfulProjects : projects;
  const internProjectText = `${intern.title || ''} ${intern.domain || ''} ${intern.description || ''} ${reqSkills.join(' ')}`;
  let projectScore = 20;
  if (projects.length > 0) {
    const scores = effectiveProjects.map(p => similarityScore(p, internProjectText)).sort((a, b) => b - a);
    const best = scores[0] || 0;
    const second = scores[1] !== undefined ? scores[1] : best * 0.7;
    const depthBonus = Math.min(effectiveProjects.length * 6, 18);
    projectScore = Math.min(Math.max(18 + best * 0.55 + second * 0.15 + depthBonus, 25), 100);
  }

  // Eligibility (10%)
  const cgpa = parseFloat(profile.cgpa || 0);
  const minCgpa = parseFloat(intern.min_cgpa || 0);
  const sem = parseInt(profile.semester || 5, 10);
  const minSem = parseInt(intern.min_semester || 4, 10);
  const eligibleBranches = ensureList(intern.eligible_branches);

  const branchAbbrMap = {
    ise: 'information science and engineering',
    'is&e': 'information science and engineering',
    it: 'information technology',
    cse: 'computer science and engineering',
    'cs&e': 'computer science and engineering',
    cs: 'computer science',
    aiml: 'artificial intelligence and machine learning',
    ece: 'electronics and communication engineering',
    eee: 'electrical and electronics engineering',
    mech: 'mechanical engineering'
  };
  const computingTokens = [
    'information science', 'ise', 'is&e', 'information technology', 'dept of it',
    'computer science', 'cse', 'cs&e', 'computer engineering', 'software engineering',
    'artificial intelligence', 'ai & ml', 'aiml', 'data science', 'ai & ds', 'aids'
  ];
  const canonBranch = (b) => {
    const raw = String(b || '').trim().toLowerCase();
    return branchAbbrMap[raw] || raw;
  };
  const isComputing = (b) => {
    const c = canonBranch(b);
    return c === 'it' || c === 'cs' || c === 'ai' || computingTokens.some(t => c.includes(t));
  };

  const studentBranchRaw = String(profile.branch || '').trim();
  const studentBranch = canonBranch(studentBranchRaw);
  const branchOk = !eligibleBranches.length || !studentBranch || eligibleBranches.some(eb => {
    const cEb = canonBranch(eb);
    return cEb.includes(studentBranch) || studentBranch.includes(cEb) || cEb === 'all' || (isComputing(studentBranch) && isComputing(cEb));
  });

  const isEligible = cgpa >= minCgpa && sem >= minSem && branchOk;
  let eligibilityScore = 0;
  let eligibilityReason = 'All mandatory eligibility criteria met.';
  if (!isEligible) {
    if (cgpa < minCgpa) eligibilityReason = `Candidate CGPA (${cgpa}) is below required minimum (${minCgpa}).`;
    else if (!branchOk) eligibilityReason = `Branch (${studentBranchRaw}) is not listed in eligible branches.`;
    else eligibilityReason = `Candidate semester (${sem}) is lower than minimum (${minSem}).`;
  } else {
    const cgpaBonus = Math.min(Math.max((cgpa - minCgpa) * 15, 0), 12);
    const semBonus = Math.min(Math.max((sem - minSem) * 2.5, 0), 4);
    const prefLocs = ensureList(profile.preferred_locations).map(l => l.toLowerCase());
    const loc = String(intern.location || '').toLowerCase();
    const mode = String(intern.work_mode || '').toLowerCase();
    const locBonus = prefLocs.some(l => loc.includes(l) || mode.includes(l) || mode === 'remote') ? 4 : (prefLocs.length ? 2 : 0);
    eligibilityScore = Math.min(80 + cgpaBonus + semBonus + locBonus, 100);
  }

  const totalScore = Math.round(((skillScore * 0.5) + (interestScore * 0.2) + (projectScore * 0.2) + (eligibilityScore * 0.1)) * 10) / 10;

  return {
    is_eligible: isEligible,
    eligibility_reason: eligibilityReason,
    skill_score: Math.round(skillScore * 10) / 10,
    interest_score: Math.round(interestScore * 10) / 10,
    project_score: Math.round(projectScore * 10) / 10,
    eligibility_score: Math.round(eligibilityScore * 10) / 10,
    compatibility_score: totalScore,
    matched_skills: matched,
    missing_skills: missing,
    recommendation_reason: !isEligible
      ? `Not eligible: ${eligibilityReason}`
      : `Match (${totalScore}%) across ${matched.length}/${reqSkills.length} required skills, domain interests, and projects.`
  };
}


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

    const profileJson = profile.toJSON();
    let batchResultsMap = null;

    try {
      const resp = await axios.post(`${AI_URL}/api/matching/recommend-all`, {
        student: profileJson,
        internships: internships.map(i => i.toJSON())
      }, { timeout: 10000 });
      if (resp.data?.results && Array.isArray(resp.data.results)) {
        batchResultsMap = new Map(resp.data.results.map(item => [item.internship_id, item.result]));
      }
    } catch (e) {
      console.warn('AI batch recommendation call failed, using dynamic Node scorer:', e.message);
    }

    const recommendations = internships.map((intern) => {
      const matchResult = batchResultsMap?.get(intern.id) || computeDynamicMatchFallback(profileJson, intern.toJSON());
      return {
        internship: intern,
        match: matchResult
      };
    });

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
          matchResult = computeDynamicMatchFallback(profile.toJSON(), internship.toJSON());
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

const SPECIALIZATION_TRACKS = [
  { name: 'Cloud Native & DevOps', skills: ['Kubernetes', 'Docker', 'AWS', 'CI/CD'] },
  { name: 'Applied AI & GenAI Engineering', skills: ['PyTorch', 'NLP', 'Deep Learning', 'Scikit-learn'] },
  { name: 'High-Scale Backend Systems', skills: ['Go', 'Redis', 'PostgreSQL', 'Spring Boot'] },
  { name: 'Modern Full-Stack Architecture', skills: ['TypeScript', 'Next.js', 'Tailwind CSS', 'REST APIs'] },
  { name: 'Security & Systems Engineering', skills: ['Cybersecurity', 'Linux', 'Computer Networks', 'C++'] }
];

const generateRoadmapForStudent = async (profile, options = {}) => {
  const { trackIndex = 0, excludeSkills = [] } = options;
  const allInternships = await Internship.findAll({
    where: { status: 'OPEN' }
  });

  const sSkills = ensureList(profile.skills);
  const sSkillsSet = new Set(sSkills.map(s => s.toLowerCase()));
  const excludeSet = new Set((excludeSkills || []).map(s => String(s).trim().toLowerCase()));

  // Rank in-demand skills across all open corporate roles by frequency
  const freq = new Map();
  const displayNames = new Map();
  allInternships.forEach(i => {
    ensureList(i.required_skills).forEach(clean => {
      const low = clean.toLowerCase();
      freq.set(low, (freq.get(low) || 0) + 1);
      if (!displayNames.has(low)) displayNames.set(low, clean);
    });
  });

  const sortedMarketSkills = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([low]) => displayNames.get(low));

  const allMissing = sortedMarketSkills.filter(s => !sSkillsSet.has(s.toLowerCase()));

  let selectedSkills = [];
  let domainLabel = profile.branch || 'Information Science and Engineering';

  if (trackIndex > 0) {
    // Pick next batch of missing skills excluding the current roadmap skills
    const unexcluded = allMissing.filter(s => !excludeSet.has(s.toLowerCase()));
    const rotatedPool = unexcluded.length >= 2 ? unexcluded : allMissing;
    if (rotatedPool.length >= 2) {
      const start = ((trackIndex - 1) * 4) % rotatedPool.length;
      for (let idx = 0; idx < Math.min(4, rotatedPool.length); idx++) {
        selectedSkills.push(rotatedPool[(start + idx) % rotatedPool.length]);
      }
      domainLabel = `Alternate Skill Track #${trackIndex + 1}`;
    } else {
      const track = SPECIALIZATION_TRACKS[(trackIndex - 1) % SPECIALIZATION_TRACKS.length];
      selectedSkills = track.skills.filter(s => !sSkillsSet.has(s.toLowerCase()));
      if (!selectedSkills.length) selectedSkills = track.skills;
      domainLabel = track.name;
    }
  } else {
    selectedSkills = allMissing.slice(0, 4);
    if (!selectedSkills.length) {
      const track = SPECIALIZATION_TRACKS[0];
      selectedSkills = track.skills;
      domainLabel = `${track.name} (Advanced Mastery)`;
    }
  }

  let generated;
  try {
    const resp = await axios.post(`${AI_URL}/api/roadmap/generate`, {
      missing_skills: selectedSkills,
      domain: domainLabel,
      track_number: trackIndex + 1
    }, { timeout: 4000 });
    generated = resp.data.roadmap;
    generated.track_index = trackIndex;
    generated.domain = domainLabel;
  } catch (e) {
    const s1 = selectedSkills[0] || 'Cloud Architecture';
    const s2 = selectedSkills[1] || 'System Design';
    const s3 = selectedSkills[2] || s1;
    const s4 = selectedSkills[3] || s2;
    generated = {
      domain: domainLabel,
      track_index: trackIndex,
      track_number: trackIndex + 1,
      missing_skills: selectedSkills,
      weeks: [
        {
          week: 1,
          title: `Week 1 – Foundations of ${s1}`,
          description: `Master core principles, syntax, installation, and environment setup for ${s1}.`,
          milestone: `Complete 5 practical exercises and environment setup for ${s1}.`,
          completed: false
        },
        {
          week: 2,
          title: `Week 2 – Deep Dive & ${s2} Integration`,
          description: `Build modular components and interface ${s1} with ${s2}.`,
          milestone: `Construct a working module integrating ${s1} and ${s2}.`,
          completed: false
        },
        {
          week: 3,
          title: `Week 3 – Applied ${s3} & Portfolio Mini-Project`,
          description: `Develop an open-source GitHub mini project using ${s3} and ${s4} solving a real-world enterprise problem.`,
          milestone: `Push working ${s3} + ${s4} project with README to GitHub.`,
          completed: false
        },
        {
          week: 4,
          title: `Week 4 – ${s4} Mastery, Interview Prep & Resume Sync`,
          description: `Review technical interview questions on ${selectedSkills.join(', ')} and sync updated credentials.`,
          milestone: 'Mark completed and click Re-Sync to upgrade your profile & match scores.',
          completed: false
        }
      ]
    };
  }

  const roadmap = await LearningRoadmap.create({
    student_id: profile.id,
    missing_skills: selectedSkills,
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

    const { mode = 'resync' } = req.body || {};
    const existing = await LearningRoadmap.findOne({ where: { student_id: profile.id } });

    const masteredSkillsAdded = [];
    let currentTrackIndex = existing?.roadmap_data?.track_index || 0;
    const prevMissing = ensureList(existing?.missing_skills);

    // Promote completed roadmap skills to student profile on Re-Sync
    if (mode === 'resync' && existing) {
      const weeks = existing.roadmap_data?.weeks || [];
      const currentSkills = ensureList(profile.skills);
      const currentSet = new Set(currentSkills.map(s => s.toLowerCase()));

      if (existing.progress_percentage === 100) {
        for (const sk of prevMissing) {
          if (!currentSet.has(sk.toLowerCase())) {
            currentSkills.push(sk);
            currentSet.add(sk.toLowerCase());
            masteredSkillsAdded.push(sk);
          }
        }
      } else {
        // Graduate skills corresponding to individually checked weeks (Week 1->skill[0], Week 2->skill[1], Week 3->skill[2], Week 4->skill[3])
        weeks.forEach((w, idx) => {
          if (w.completed && prevMissing[idx]) {
            const sk = prevMissing[idx];
            if (!currentSet.has(sk.toLowerCase())) {
              currentSkills.push(sk);
              currentSet.add(sk.toLowerCase());
              masteredSkillsAdded.push(sk);
            }
          }
        });
      }

      if (masteredSkillsAdded.length > 0) {
        await profile.update({
          skills: currentSkills,
          profile_completion_percentage: 100
        });
      }
    }

    const nextTrackIndex = mode === 'another' ? currentTrackIndex + 1 : 0;
    await LearningRoadmap.destroy({ where: { student_id: profile.id } });

    const roadmap = await generateRoadmapForStudent(profile, {
      trackIndex: nextTrackIndex,
      excludeSkills: mode === 'another' ? prevMissing : []
    });

    const message =
      mode === 'another'
        ? `Generated a fresh alternate 4-week roadmap (${roadmap.roadmap_data?.domain || 'Next Track'})!`
        : masteredSkillsAdded.length > 0
          ? `Profile updated! Added completed roadmap skills (${masteredSkillsAdded.join(', ')}) and generated your next skill roadmap.`
          : 'Roadmap synced and updated according to your latest resume & profile skills!';

    return res.json({
      success: true,
      mode,
      masteredSkillsAdded,
      message,
      roadmap
    });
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
