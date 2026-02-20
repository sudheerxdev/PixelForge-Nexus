const { deepSanitize } = require('../utils/sanitize');

const sanitizeRequest = (req, _res, next) => {
  req.body = deepSanitize(req.body);
  req.query = deepSanitize(req.query);
  req.params = deepSanitize(req.params);
  next();
};

module.exports = sanitizeRequest;
