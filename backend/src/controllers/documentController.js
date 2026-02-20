const fs = require('fs');
const path = require('path');
const query = require('../db/query');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  ensureCanUploadDocument,
  ensureCanViewProject
} = require('../utils/projectPermissions');

const uploadDocument = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  await ensureCanUploadDocument(req.user, projectId);

  if (!req.file) {
    throw new ApiError(400, 'A PDF or DOC file is required');
  }

  const relativePath = path.join(env.uploadDir, req.file.filename);

  const { rows } = await query(
    `INSERT INTO documents (project_id, original_name, stored_name, mime_type, file_size, file_path, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, project_id, original_name, mime_type, file_size, uploaded_by, upload_date`,
    [
      projectId,
      req.file.originalname,
      req.file.filename,
      req.file.mimetype,
      req.file.size,
      relativePath,
      req.user.id
    ]
  );

  res.status(201).json({ document: rows[0] });
});

const listProjectDocuments = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  await ensureCanViewProject(req.user, projectId);

  const { rows } = await query(
    `SELECT id, project_id, original_name, mime_type, file_size, uploaded_by, upload_date
     FROM documents
     WHERE project_id = $1
     ORDER BY upload_date DESC`,
    [projectId]
  );

  res.json({ documents: rows });
});

const downloadDocument = asyncHandler(async (req, res) => {
  const documentId = Number(req.params.id);

  const { rows } = await query(
    `SELECT d.id, d.project_id, d.original_name, d.file_path, d.mime_type
     FROM documents d
     WHERE d.id = $1`,
    [documentId]
  );

  const document = rows[0];
  if (!document) {
    throw new ApiError(404, 'Document not found');
  }

  await ensureCanViewProject(req.user, document.project_id);

  const absolutePath = path.resolve(process.cwd(), document.file_path);
  if (!fs.existsSync(absolutePath)) {
    throw new ApiError(404, 'Stored file is missing');
  }

  res.setHeader('Content-Type', document.mime_type || 'application/octet-stream');
  res.download(absolutePath, document.original_name);
});

module.exports = {
  uploadDocument,
  listProjectDocuments,
  downloadDocument
};
