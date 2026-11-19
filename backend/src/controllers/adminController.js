const { User, StudentProfile, CompanyProfile, Internship, Application, Allocation } = require('../models');

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStudents = await User.count({ where: { role: 'STUDENT' } });
    const totalCompanies = await User.count({ where: { role: 'COMPANY' } });
    const totalInternships = await Internship.count();
    const totalApplications = await Application.count();
    const totalAllocations = await Allocation.count({ where: { status: 'CONFIRMED' } });

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalStudents,
        totalCompanies,
        totalInternships,
        totalApplications,
        totalAllocations
      }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      include: [{ model: StudentProfile }, { model: CompanyProfile }],
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'ADMIN') return res.status(400).json({ error: 'Cannot delete admin account' });

    await user.destroy();
    return res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.findAll({
      include: [
        { model: CompanyProfile },
        { model: Application }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: internships.length, internships });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.deleteInternship = async (req, res) => {
  try {
    const { id } = req.params;
    const internship = await Internship.findByPk(id);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    await internship.destroy();
    return res.json({ success: true, message: 'Internship listing removed successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      include: [
        { model: StudentProfile, include: [{ model: User, attributes: ['name', 'email'] }] },
        { model: Internship, include: [{ model: CompanyProfile }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
