const express = require('express');
const handleValidationErrors = require('../middleware/handleValidationErrors');
const requireRoles = require('../middleware/requireRoles');
const { ROLES } = require('../constants/roles');
const {
  projectIdValidator,
  documentIdValidator
} = require('./validators');
const {
  uploadDocument,
  listProjectDocuments,
  downloadDocument
} = require('../controllers/documentController');
const { singleProjectDocumentUpload } = require('../middleware/upload');

const router = express.Router();

router.get('/projects/:id/documents', projectIdValidator, handleValidationErrors, listProjectDocuments);

router.post(
  '/projects/:id/documents',
  requireRoles(ROLES.ADMIN, ROLES.PROJECT_LEAD),
  projectIdValidator,
  handleValidationErrors,
  singleProjectDocumentUpload('file'),
  uploadDocument
);

router.get('/documents/:id/download', documentIdValidator, handleValidationErrors, downloadDocument);

module.exports = router;
