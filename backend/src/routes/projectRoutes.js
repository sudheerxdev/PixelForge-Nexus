const express = require('express');
const handleValidationErrors = require('../middleware/handleValidationErrors');
const requireRoles = require('../middleware/requireRoles');
const { ROLES } = require('../constants/roles');
const {
  createProjectValidator,
  projectIdValidator,
  assignDeveloperValidator,
  removeAssignmentValidator
} = require('./validators');
const {
  createProject,
  listProjects,
  getProjectDetails,
  markProjectCompleted,
  deleteProject,
  assignDeveloper,
  removeAssignment
} = require('../controllers/projectController');

const router = express.Router();

router.get('/', listProjects);
router.get('/:id', projectIdValidator, handleValidationErrors, getProjectDetails);
router.post('/', requireRoles(ROLES.ADMIN), createProjectValidator, handleValidationErrors, createProject);
router.patch('/:id/complete', requireRoles(ROLES.ADMIN), projectIdValidator, handleValidationErrors, markProjectCompleted);
router.delete('/:id', requireRoles(ROLES.ADMIN), projectIdValidator, handleValidationErrors, deleteProject);

router.post(
  '/:id/assignments',
  requireRoles(ROLES.ADMIN, ROLES.PROJECT_LEAD),
  assignDeveloperValidator,
  handleValidationErrors,
  assignDeveloper
);

router.delete(
  '/:id/assignments/:userId',
  requireRoles(ROLES.ADMIN, ROLES.PROJECT_LEAD),
  removeAssignmentValidator,
  handleValidationErrors,
  removeAssignment
);

module.exports = router;
