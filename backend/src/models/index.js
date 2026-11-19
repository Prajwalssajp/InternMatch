const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// 1. User
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('STUDENT', 'COMPANY', 'ADMIN'), defaultValue: 'STUDENT' },
  avatar: { type: DataTypes.STRING, defaultValue: '' }
}, { timestamps: true });

// 2. StudentProfile
const StudentProfile = sequelize.define('StudentProfile', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  college: { type: DataTypes.STRING, defaultValue: 'RV College of Engineering' },
  degree: { type: DataTypes.STRING, defaultValue: 'B.E. / B.Tech' },
  branch: { type: DataTypes.STRING, defaultValue: 'Information Science and Engineering' },
  semester: { type: DataTypes.INTEGER, defaultValue: 5 },
  cgpa: { type: DataTypes.FLOAT, defaultValue: 8.5 },
  skills: { type: DataTypes.JSON, defaultValue: [] },
  interests: { type: DataTypes.JSON, defaultValue: [] },
  projects: { type: DataTypes.JSON, defaultValue: [] },
  preferred_domains: { type: DataTypes.JSON, defaultValue: [] },
  preferred_locations: { type: DataTypes.JSON, defaultValue: ['Bangalore'] },
  resume_url: { type: DataTypes.STRING, defaultValue: '' },
  resume_parsed_data: { type: DataTypes.JSON, defaultValue: {} },
  profile_completion_percentage: { type: DataTypes.INTEGER, defaultValue: 85 }
}, { timestamps: true });

// 3. CompanyProfile
const CompanyProfile = sequelize.define('CompanyProfile', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  company_name: { type: DataTypes.STRING, allowNull: false },
  industry: { type: DataTypes.STRING, defaultValue: 'Information Technology' },
  website: { type: DataTypes.STRING, defaultValue: '' },
  description: { type: DataTypes.TEXT, defaultValue: '' },
  location: { type: DataTypes.STRING, defaultValue: 'Bangalore, India' }
}, { timestamps: true });

// 4. Internship
const Internship = sequelize.define('Internship', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  domain: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  required_skills: { type: DataTypes.JSON, defaultValue: [] },
  min_cgpa: { type: DataTypes.FLOAT, defaultValue: 7.0 },
  eligible_branches: { type: DataTypes.JSON, defaultValue: ['Information Science and Engineering', 'Computer Science'] },
  min_semester: { type: DataTypes.INTEGER, defaultValue: 5 },
  seats: { type: DataTypes.INTEGER, defaultValue: 2 },
  duration_weeks: { type: DataTypes.INTEGER, defaultValue: 12 },
  stipend_amount: { type: DataTypes.STRING, defaultValue: 'Rs. 25,000 / month' },
  work_mode: { type: DataTypes.ENUM('Remote', 'On-site', 'Hybrid'), defaultValue: 'Hybrid' },
  location: { type: DataTypes.STRING, defaultValue: 'Bangalore, India' },
  status: { type: DataTypes.ENUM('OPEN', 'CLOSED', 'ALLOCATED'), defaultValue: 'OPEN' }
}, { timestamps: true });

// 5. Application
const Application = sequelize.define('Application', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  compatibility_score: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  match_breakdown: { type: DataTypes.JSON, defaultValue: {} },
  preference_rank: { type: DataTypes.INTEGER, defaultValue: 1 },
  status: { 
    type: DataTypes.ENUM('Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'),
    defaultValue: 'Applied'
  }
}, { timestamps: true });

// 6. Allocation
const Allocation = sequelize.define('Allocation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  compatibility_score: { type: DataTypes.FLOAT, allowNull: false },
  allocation_rank: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('PROPOSED', 'CONFIRMED', 'REJECTED'), defaultValue: 'PROPOSED' },
  confirmed_at: { type: DataTypes.DATE, allowNull: true }
}, { timestamps: true });

// 7. Notification
const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: { type: DataTypes.STRING, defaultValue: 'info' },
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { timestamps: true });

// 8. LearningRoadmap
const LearningRoadmap = sequelize.define('LearningRoadmap', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  missing_skills: { type: DataTypes.JSON, defaultValue: [] },
  roadmap_data: { type: DataTypes.JSON, defaultValue: {} },
  progress_percentage: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { timestamps: true });

// Associations
User.hasOne(StudentProfile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
StudentProfile.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(CompanyProfile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
CompanyProfile.belongsTo(User, { foreignKey: 'user_id' });

CompanyProfile.hasMany(Internship, { foreignKey: 'company_id', onDelete: 'CASCADE' });
Internship.belongsTo(CompanyProfile, { foreignKey: 'company_id' });

StudentProfile.hasMany(Application, { foreignKey: 'student_id', onDelete: 'CASCADE' });
Application.belongsTo(StudentProfile, { foreignKey: 'student_id' });

Internship.hasMany(Application, { foreignKey: 'internship_id', onDelete: 'CASCADE' });
Application.belongsTo(Internship, { foreignKey: 'internship_id' });

Internship.hasMany(Allocation, { foreignKey: 'internship_id', onDelete: 'CASCADE' });
Allocation.belongsTo(Internship, { foreignKey: 'internship_id' });

StudentProfile.hasMany(Allocation, { foreignKey: 'student_id', onDelete: 'CASCADE' });
Allocation.belongsTo(StudentProfile, { foreignKey: 'student_id' });

User.hasMany(Notification, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

StudentProfile.hasOne(LearningRoadmap, { foreignKey: 'student_id', onDelete: 'CASCADE' });
LearningRoadmap.belongsTo(StudentProfile, { foreignKey: 'student_id' });

module.exports = {
  sequelize,
  User,
  StudentProfile,
  CompanyProfile,
  Internship,
  Application,
  Allocation,
  Notification,
  LearningRoadmap
};
