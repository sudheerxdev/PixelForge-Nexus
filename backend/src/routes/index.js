const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const projectRoutes = require('./projectRoutes');
const documentRoutes = require('./documentRoutes');
const settingsRoutes = require('./settingsRoutes');
const teamRoutes = require('./teamRoutes');
const authenticate = require('../middleware/authenticate');
const requireCsrf = require('../middleware/requireCsrf');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);

router.use(authenticate, requireCsrf);
router.use('/users', userRoutes);
router.use('/projects', projectRoutes);
router.use('/', documentRoutes);
router.use('/settings', settingsRoutes);
router.use('/team', teamRoutes);

module.exports = router;
