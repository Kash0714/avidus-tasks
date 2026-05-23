const express = require('express');
const {
  getAllUsers,
  deleteUser,
  updateUserStatus,
  updateUserRole,
  getAllTasks,
  adminDeleteTask,
  getAnalytics,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// All admin routes are protected and admin-only
router.use(protect, adminOnly);

// Analytics
router.get('/analytics', getAnalytics);

// User management
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/users/:id/role', updateUserRole);

// Task monitoring
router.get('/tasks', getAllTasks);
router.delete('/tasks/:id', adminDeleteTask);

module.exports = router;
