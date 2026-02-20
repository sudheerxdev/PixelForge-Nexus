const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const baseRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' }
});

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts, please try again later.' }
});

const applySecurity = (app) => {
  // Security headers mitigate common attacks (XSS, clickjacking, MIME sniffing).
  app.use(helmet({
    contentSecurityPolicy: false
  }));

  // Restrict cross-origin requests to the trusted frontend origin.
  app.use(cors({
    origin: env.frontendOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token']
  }));

  // Baseline brute-force and abuse protection.
  app.use(baseRateLimiter);
  app.use('/api/auth/login', loginRateLimiter);
};

module.exports = applySecurity;
