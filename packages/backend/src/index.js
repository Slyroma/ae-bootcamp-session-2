const { createApp } = require('./app');
const { createDatabase } = require('./database');

const PORT = process.env.PORT || 3030;
const database = createDatabase(process.env.DATABASE_PATH || ':memory:');
const app = createApp({ database });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api/tasks`);
});