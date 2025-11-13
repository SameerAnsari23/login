const passport = require('passport');
const LocalStrategy = require('passport-local');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/user');

/* -------------------------- Google OAuth Strategy -------------------------- */
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: `${process.env.BASE_URL}/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      // profile object contains user info from Google
      try {
        // 1. Check if user already exists
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          return done(null, user); // User exists, log them in
        }

        // 2. Check if email is already in use by a local account
        const email = profile.emails?.[0]?.value;
        if (email) {
          const existingUser = await User.findOne({ email });
          if (existingUser) {
            return done(null, false, {
              message:
                'Email already registered. Please log in with your password.',
            });
          }
        }

        // 3. Create a new user
        const newUser = await User.create({
          googleId: profile.id,
          email: email,
          displayName: profile.displayName, // <-- KEY CHANGE
          googleImg: profile.photos?.[0]?.value,
          provider: 'google',
          // No password
        });

        return done(null, newUser);
      } catch (err) {
        return done(err);
      }
    }
  )
);

/* ----------------------------- Local Strategy ------------------------------ */
// Configure to use 'email' instead of 'username'
passport.use(
  new LocalStrategy(
    { usernameField: 'email' }, // <-- KEY CHANGE
    async (email, password, done) => {
      try {
        // 1. Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
          // Fulfills "email id wrong" requirement
          return done(null, false, { message: 'Email not found.' });
        }

        // 2. Check if account is local
        if (user.provider !== 'local') {
          return done(null, false, {
            message: `That email is registered with ${user.provider}. Please log in using ${user.provider}.`,
          });
        }

        // 3. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          // Fulfills "same as for password" requirement
          return done(null, false, { message: 'Incorrect password.' });
        }

        // 4. Success
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

/* --------------------------- Passport Serialization ------------------------ */
// Saves user ID to the session
passport.serializeUser((user, done) => {
  done(null, user.id); // user.id is the _id from MongoDB
});

/* -------------------------- Passport Deserialization ----------------------- */
// Attaches the full user object to req.user on subsequent requests
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;