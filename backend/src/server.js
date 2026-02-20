const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log(`PixelForge Nexus backend running on port ${env.port}`);
});
