const xss = require('xss');

const sanitizeString = (value) => xss(value.trim(), {
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script']
});

const deepSanitize = (input, key = '') => {
  if (Array.isArray(input)) {
    return input.map((entry) => deepSanitize(entry, key));
  }

  if (input && typeof input === 'object') {
    return Object.keys(input).reduce((acc, key) => {
      acc[key] = deepSanitize(input[key], key);
      return acc;
    }, {});
  }

  if (typeof input === 'string') {
    if (key.toLowerCase().includes('password')) {
      return input;
    }
    return sanitizeString(input);
  }

  return input;
};

module.exports = { deepSanitize };
