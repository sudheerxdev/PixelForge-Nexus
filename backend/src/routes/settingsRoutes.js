const express = require('express');
const handleValidationErrors = require('../middleware/handleValidationErrors');
const { changePasswordValidator } = require('./validators');
const { getAccount, changePassword } = require('../controllers/settingsController');

const router = express.Router();

router.get('/me', getAccount);
router.patch('/password', changePasswordValidator, handleValidationErrors, changePassword);

module.exports = router;
