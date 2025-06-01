const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    console.log("❌ No token received");
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Decoded token:", decoded);

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      console.log("❌ User not found for decoded ID:", decoded.id);
      return res.status(401).json({ message: 'User not found' });
    }

    console.log("✅ Authenticated user:", user.email);
    req.user = user;
    next();
  } catch (err) {
    console.log("❌ Token verification failed:", err.message);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = auth;
