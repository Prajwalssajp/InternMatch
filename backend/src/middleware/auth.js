const jwt = require('jsonwebtoken');
const { User, StudentProfile, CompanyProfile } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'internmatch_ai_super_secret_jwt_key_2026';

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token missing or invalid format' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      include: [
        { model: StudentProfile },
        { model: CompanyProfile }
      ]
    });

    if (!user) {
      return res.status(401).json({ error: 'User does not exist' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
};

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied. Requires one of: ${allowedRoles.join(', ')}` });
    }
    next();
  };
};

module.exports = { authenticate, requireRole, JWT_SECRET };
