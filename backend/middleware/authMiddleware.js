const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jsonDb = require('../config/jsonDb');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_12345');

      // Get user from the database or JSON fallback
      if (global.isMongoConnected) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        const fallbackUser = jsonDb.getUserById(decoded.id);
        if (fallbackUser) {
          const { password, ...userWithoutPassword } = fallbackUser;
          req.user = userWithoutPassword;
        }
      }

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error('Auth error:', error);
      res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
