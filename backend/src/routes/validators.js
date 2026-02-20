const { body, param } = require('express-validator');
const { ROLES } = require('../constants/roles');

const roleValues = Object.values(ROLES);

const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isString().isLength({ min: 8, max: 72 }).withMessage('Password is required')
];

const createUserValidator = [
  body('name').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 12, max: 72 })
    .withMessage('Password must be between 12 and 72 characters'),
  body('role').isIn(roleValues).withMessage(`Role must be one of: ${roleValues.join(', ')}`)
];

const updateUserValidator = [
  param('id').isInt({ min: 1 }).withMessage('Valid user id is required'),
  body('name').optional().isString().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isString().isLength({ min: 12, max: 72 }),
  body('role').optional().isIn(roleValues)
];

const createProjectValidator = [
  body('name').isString().trim().isLength({ min: 3, max: 150 }).withMessage('Project name must be between 3 and 150 characters'),
  body('description').isString().trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('deadline').isISO8601().withMessage('Deadline must be an ISO date'),
  body('leadId').optional({ nullable: true }).isInt({ min: 1 }).withMessage('leadId must be a positive integer')
];

const projectIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('Valid project id is required')
];

const assignDeveloperValidator = [
  param('id').isInt({ min: 1 }).withMessage('Valid project id is required'),
  body('developerId').isInt({ min: 1 }).withMessage('developerId must be a positive integer')
];

const removeAssignmentValidator = [
  param('id').isInt({ min: 1 }).withMessage('Valid project id is required'),
  param('userId').isInt({ min: 1 }).withMessage('Valid user id is required')
];

const documentIdValidator = [
  param('id').isInt({ min: 1 }).withMessage('Valid document id is required')
];

const changePasswordValidator = [
  body('currentPassword').isString().isLength({ min: 8, max: 72 }).withMessage('Current password is required'),
  body('newPassword').isString().isLength({ min: 12, max: 72 }).withMessage('New password must be between 12 and 72 characters')
];

module.exports = {
  loginValidator,
  createUserValidator,
  updateUserValidator,
  createProjectValidator,
  projectIdValidator,
  assignDeveloperValidator,
  removeAssignmentValidator,
  documentIdValidator,
  changePasswordValidator
};
