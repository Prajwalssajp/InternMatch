const { Notification } = require('../models');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    return res.json({ success: true, notifications });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.update(
      { is_read: true },
      { where: { id, user_id: req.user.id } }
    );
    return res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
