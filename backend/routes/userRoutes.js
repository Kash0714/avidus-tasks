const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

router.use(protect);

// Update own profile
router.put('/profile', async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
