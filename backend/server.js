const app = require('./src/app');
const config = require('./src/config');
const { testConnection } = require('./src/database/db');

async function start() {
  await testConnection();
  app.listen(config.port, () => {
    console.log(`CHITECHMA Attendance Server running on port ${config.port}`);
    console.log(`Health check: http://localhost:${config.port}/health`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
