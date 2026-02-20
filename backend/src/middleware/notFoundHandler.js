const ApiError = require('../utils/ApiError');

const notFoundHandler = (_req, _res, next) => {
  next(new ApiError(404, 'Route not found'));
};

module.exports = notFoundHandler;
