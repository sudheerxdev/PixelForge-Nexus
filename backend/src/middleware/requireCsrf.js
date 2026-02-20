const ApiError = require('../utils/ApiError');
const env = require('../config/env');

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const requireCsrf = (req, _res, next) => {
  if (!unsafeMethods.has(req.method.toUpperCase())) {
    return next();
  }

  // Enforce same trusted origin for state-changing requests.
  const origin = req.headers.origin;
  const expectedOrigin = env.frontendOrigin;
  if (origin && expectedOrigin && origin !== expectedOrigin) {
    return next(new ApiError(403, 'Invalid request origin'));
  }

  // Require CSRF token bound to the authenticated JWT payload.
  const csrfHeader = req.headers['x-csrf-token'];
  if (!csrfHeader || !req.user || csrfHeader !== req.user.csrfToken) {
    return next(new ApiError(403, 'CSRF token validation failed'));
  }

  return next();
};

module.exports = requireCsrf;
