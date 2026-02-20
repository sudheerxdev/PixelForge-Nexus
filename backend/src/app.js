const express = require('express');
const applySecurity = require('./middleware/applySecurity');
const sanitizeRequest = require('./middleware/sanitizeRequest');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

applySecurity(app);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/api', sanitizeRequest, routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
