const errorHandler = (error, _req, res, _next) => {
  const status = error.statusCode || 500;
  const payload = {
    message: status === 500 ? 'Internal server error' : error.message
  };

  if (error.details && status < 500) {
    payload.details = error.details;
  }

  if (process.env.NODE_ENV !== 'production' && status === 500) {
    payload.debug = error.message;
  }

  res.status(status).json(payload);
};

module.exports = errorHandler;
