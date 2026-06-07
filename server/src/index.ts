import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import tasksRouter from './routes/tasks.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/tasks', tasksRouter);

// Error handler
app.use(errorHandler);

// Init DB then start
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`[TaskFlow Server] http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

export default app;
