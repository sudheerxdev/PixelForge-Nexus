const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const uploadPath = path.resolve(process.cwd(), env.uploadDir);
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/msword'
]);

const allowedExtensions = new Set(['.pdf', '.doc']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadPath),
  filename: (_req, file, cb) => {
    // Store randomized server-side names to avoid path traversal and guessing.
    const ext = path.extname(file.originalname).toLowerCase();
    const fileName = `${crypto.randomUUID()}${ext}`;
    cb(null, fileName);
  }
});

const fileFilter = (_req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const mimeOk = allowedMimeTypes.has(file.mimetype);
  const extensionOk = allowedExtensions.has(extension);

  // Validate both MIME type and extension to reduce malicious upload bypasses.
  if (!mimeOk || !extensionOk) {
    cb(new ApiError(400, 'Only PDF and DOC files are allowed'));
    return;
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxFileSize }
});

const singleProjectDocumentUpload = (fieldName = 'file') => (req, res, next) => {
  upload.single(fieldName)(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      next(new ApiError(400, `File size exceeds ${Math.round(env.maxFileSize / (1024 * 1024))}MB`));
      return;
    }

    next(error);
  });
};

module.exports = { singleProjectDocumentUpload };
