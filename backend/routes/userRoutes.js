const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

// GET current user profile
router.get('/me', auth, async (req, res) => {
  try {
    res.json(req.user); // returns the user already fetched in middleware
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// UPDATE user profile
router.put('/me', auth, async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = req.user;

    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

module.exports = router;
