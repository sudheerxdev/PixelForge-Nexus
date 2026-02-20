const express = require('express');
const handleValidationErrors = require('../middleware/handleValidationErrors');
const { login } = require('../controllers/authController');
const { loginValidator } = require('./validators');

const router = express.Router();

router.post('/login', loginValidator, handleValidationErrors, login);

module.exports = router;
