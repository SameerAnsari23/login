const express = require('express');
const passport = require('passport');
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const {
  validateSignup,
  validateLogin,
} = require('../middleware/validationMiddleware');

const router = express.Router();

// ------------------------------ Signup Route -------------------------------- //
router.post('/signup', validateSignup, authController.postSignUp);

// ------------------------------ Login Routes -------------------------------- //
// POST /api/v1/auth/login
router.post('/login', validateLogin, (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    // 1. Handle any server errors
    if (err) {
      return next(err);
    }

    // 2. Handle authentication failure (wrong email, wrong password)
    if (!user) {
      return res.status(401).json({ error: info.message });
    }

    // 3. Handle success
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }

      const { _id, email, displayName, provider, googleImg } = user;
      return res.status(200).json({
        user: { _id, email, displayName, provider, googleImg },
      });
    });
  })(req, res, next); // This immediately invokes the middleware
});

// ----------------------------- Profile Route (Session Check) ---------------- //
// GET /api/v1/auth/me
router.get('/me', isAuthenticated, authController.getMe);

// ------------------------------ Logout Route -------------------------------- //
// GET /api/v1/auth/logout
router.get('/logout', isAuthenticated, authController.getLogout);

module.exports = router;