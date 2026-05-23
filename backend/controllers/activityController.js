const ActivityLog = require('../models/ActivityLog');

// @desc    Get activity logs (admin - all, user - own)
// @route   GET /api/activity
// @access  Protected
const getActivityLogs = async (req, res, next) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;
    const filter = {};

    // Non-admins can only see their own logs
    if (req.user.role !== 'Admin') {
      filter.user = req.user._id;
    }

    if (action) filter.action = action;

    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      ActivityLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      logs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActivityLogs };
