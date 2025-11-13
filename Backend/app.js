require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const passport = require('./authentication/passport'); 
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

// --- Routes ---
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middleware

// 1. Helmet: Sets secure HTTP headers
app.use(helmet());

// 2. CORS: Allows requests from your React frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL, 
    credentials: true, 
  })
);

// 3. Rate Limiter: Protects against brute-force attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100, 
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use(limiter);

// ------------------------------ Standard Middleware ------------------------- //

// Body parsers
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// ------------------------------ Session Setup ------------------------------- //
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, 
    cookie: {
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production', 
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      sameSite: 'lax', 
    },
    // store: MongoStore.create({ mongoUrl: process.env.DATABASE_URL }) // Use MongoStore for production
  })
);

// ------------------------------ Passport Setup ------------------------------ //
app.use(passport.initialize());
app.use(passport.session());

// ------------------------------ Google Auth Routes -------------------------- //
// These routes are not part of the JSON API, they handle the OAuth redirect flow
app.get(
  '/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }) // Request email
);

app.get(
  '/auth/google/callback',
  passport.authenticate('google', {
    failureRedirect: process.env.CLIENT_URL, // Redirect to the root on failure
  }),
  (req, res) => {
    // Successful authentication → redirect to the *root* of your React app
    res.redirect(process.env.CLIENT_URL); // <-- KEY CHANGE
  }
);

// ------------------------------ API Routes Setup ---------------------------- //
app.use('/api/v1/auth', authRoutes);

// ------------------------------ 404 & Error Handling ------------------------ //
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not Found' });
});

app.use(errorHandler);

// ----------------------------- Database & Server Start ---------------------- //
mongoose
  .connect(process.env.DATABASE_URL)
  .then(() => {
    console.log('Database connected successfully');
    app.listen(PORT, () => {
      console.log(`Server running at: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database Connection Error:', err);
    process.exit(1); 
  });