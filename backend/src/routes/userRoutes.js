const express = require('express');
const { ROLES } = require('../constants/roles');
const requireRoles = require('../middleware/requireRoles');
const handleValidationErrors = require('../middleware/handleValidationErrors');
const {
  createUserValidator,
  updateUserValidator
} = require('./validators');
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();

router.use(requireRoles(ROLES.ADMIN));

router.get('/', listUsers);
router.post('/', createUserValidator, handleValidationErrors, createUser);
router.patch('/:id', updateUserValidator, handleValidationErrors, updateUser);
router.delete('/:id', updateUserValidator.slice(0, 1), handleValidationErrors, deleteUser);

module.exports = router;
