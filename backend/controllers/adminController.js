const User = require('../models/User');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const logActivity = require('../middleware/activityLogger');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, status, page = 1, limit = 10, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      users,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Delete all tasks by this user
    await Task.deleteMany({ createdBy: user._id });
    await user.deleteOne();

    await logActivity({
      userId: req.user._id,
      action: 'USER_DELETED',
      description: `Admin deleted user: ${user.name} (${user.email})`,
      metadata: { deletedUserId: user._id, deletedUserEmail: user.email },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'User and their tasks deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user status
// @route   PATCH /api/admin/users/:id/status
// @access  Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Active or Inactive.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot change your own status.' });
    }

    user.status = status;
    await user.save({ validateBeforeSave: false });

    await logActivity({
      userId: req.user._id,
      action: 'STATUS_CHANGED',
      description: `Admin changed status of ${user.name} to ${status}`,
      metadata: { targetUserId: user._id, newStatus: status },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: `User status updated to ${status}.`, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PATCH /api/admin/users/:id/role
// @access  Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['Admin', 'User'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be Admin or User.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.role = role;
    await user.save({ validateBeforeSave: false });

    await logActivity({
      userId: req.user._id,
      action: 'USER_UPDATED',
      description: `Admin changed role of ${user.name} to ${role}`,
      metadata: { targetUserId: user._id, newRole: role },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: `User role updated to ${role}.`, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks (admin)
// @route   GET /api/admin/tasks
// @access  Admin
const getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, userId, page = 1, limit = 10, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (userId) filter.createdBy = userId;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('createdBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Task.countDocuments(filter),
    ]);

    res.json({
      success: true,
      tasks,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete any task (admin)
// @route   DELETE /api/admin/tasks/:id
// @access  Admin
const adminDeleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name email');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    await task.deleteOne();

    await logActivity({
      userId: req.user._id,
      action: 'TASK_DELETED',
      description: `Admin deleted task: "${task.title}" (by ${task.createdBy?.name})`,
      metadata: { taskId: task._id, taskTitle: task.title },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics / dashboard stats
// @route   GET /api/admin/analytics
// @access  Admin
const getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminCount,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'Active' }),
      User.countDocuments({ status: 'Inactive' }),
      User.countDocuments({ role: 'Admin' }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'Completed' }),
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'In Progress' }),
      ActivityLog.find()
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    res.json({
      success: true,
      analytics: {
        users: { total: totalUsers, active: activeUsers, inactive: inactiveUsers, admins: adminCount },
        tasks: { total: totalTasks, completed: completedTasks, pending: pendingTasks, inProgress: inProgressTasks },
        recentActivities,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  updateUserStatus,
  updateUserRole,
  getAllTasks,
  adminDeleteTask,
  getAnalytics,
};
