const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, StudentProfile, CompanyProfile, Notification } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/'`~;]).{8,}$/;

exports.registerStudent = async (req, res) => {
  try {
    const { name, email, password, college, degree, branch, semester, cgpa } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (!STRONG_PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        error: 'Password is too weak. Use at least 8 characters including uppercase, lowercase, a number, and a special character (e.g. @, #, $, !).'
      });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'STUDENT'
    });

    const studentProfile = await StudentProfile.create({
      user_id: user.id,
      college: college || '',
      degree: degree || 'B.E. / B.Tech',
      branch: branch || 'Information Science and Engineering',
      semester: parseInt(semester) || 5,
      cgpa: parseFloat(cgpa) || 8.0,
      skills: [],
      interests: [],
      projects: [],
      preferred_domains: [],
      preferred_locations: [],
      resume_url: '',
      profile_completion_percentage: 25
    });

    await Notification.create({
      user_id: user.id,
      title: 'Welcome to InternMatch AI!',
      message: 'Your student account has been created. Upload your resume to unlock AI matching.',
      type: 'success'
    });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile
      }
    });
  } catch (error) {
    console.error('Error in registerStudent:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.registerCompany = async (req, res) => {
  try {
    const { name, email, password, company_name, industry, website, description, location } = req.body;
    if (!name || !email || !password || !company_name) {
      return res.status(400).json({ error: 'Name, email, password and company name are required' });
    }
    if (!STRONG_PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        error: 'Password is too weak. Use at least 8 characters including uppercase, lowercase, a number, and a special character (e.g. @, #, $, !).'
      });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'COMPANY'
    });

    const companyProfile = await CompanyProfile.create({
      user_id: user.id,
      company_name: company_name || name,
      industry: industry || 'Information Technology',
      website: website || '',
      description: description || 'Pioneering technology and AI engineering company.',
      location: location || 'Bangalore, India'
    });

    await Notification.create({
      user_id: user.id,
      title: 'Company Portal Activated',
      message: 'Post your internship openings to start receiving ranked student applicants.',
      type: 'success'
    });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyProfile
      }
    });
  } catch (error) {
    console.error('Error in registerCompany:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({
      where: { email },
      include: [{ model: StudentProfile }, { model: CompanyProfile }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Role check if specified
    if (role && user.role !== role.toUpperCase()) {
      return res.status(403).json({ error: `Account is registered as ${user.role}, not ${role}` });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        studentProfile: user.StudentProfile,
        companyProfile: user.CompanyProfile
      }
    });
  } catch (error) {
    console.error('Error in login:', error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ model: StudentProfile }, { model: CompanyProfile }]
    });
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
