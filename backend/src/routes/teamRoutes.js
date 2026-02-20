const express = require('express');
const requireRoles = require('../middleware/requireRoles');
const { ROLES } = require('../constants/roles');
const { listDevelopers } = require('../controllers/userController');

const router = express.Router();

router.get('/developers', requireRoles(ROLES.ADMIN, ROLES.PROJECT_LEAD), listDevelopers);

module.exports = router;
