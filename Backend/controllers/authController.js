const User = require('../models/user');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const saltRounds = 12;

// POST /api/v1/auth/signup
module.exports.postSignUp = async (req, res, next) => {
  // 1. Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // Changed from { username, password, email }
  const { password, email } = req.body;

  try {
    // 2. Check if email already exists
    let user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      // Fulfills "email is already present... send... msg"
      return res
        .status(409)
        .json({ error: 'Email is already registered. Please log in.' }); // 409 Conflict
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Create new user
    // Generate displayName from the local part of the email
    const displayName = email.split('@')[0];

    user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      displayName: displayName,
      provider: 'local',
    });

    // 5. Log the user in immediately (fulfills "send it to the profile page")
    req.login(user, (err) => {
      if (err) {
        return next(err); // Pass error to the central handler
      }

      // 6. Send back user data, just like a normal login
      // The frontend will see this and redirect to the profile page
      const { _id, email, displayName, provider, googleImg } = user;
      return res.status(201).json({
        user: { _id, email, displayName, provider, googleImg },
      });
    });
  } catch (err) {
    next(err); // Pass error to the central handler
  }
};

// POST /api/v1/auth/login
// This runs *after* passport.authenticate('local') succeeds
module.exports.postLogin = (req, res) => {
  // req.user is populated by Passport.
  // We send back the user data, the frontend handles the redirect
  const { _id, email, displayName, provider, googleImg } = req.user;
  res.status(200).json({
    user: { _id, email, displayName, provider, googleImg },
  });
};

// GET /api/v1/auth/me
module.exports.getMe = (req, res) => {
  // req.user is populated by passport.deserializeUser
  const { _id, email, displayName, provider, googleImg } = req.user;
  res.status(200).json({
    user: { _id, email, displayName, provider, googleImg },
  });
};

// GET /api/v1/auth/logout
module.exports.getLogout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    // Session is destroyed
    res.status(200).json({ message: 'Logged out successfully' });
  });
};