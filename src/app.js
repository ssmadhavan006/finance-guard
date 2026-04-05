import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';

import authRoutes      from './modules/auth/auth.routes.js';
import userRoutes      from './modules/users/users.routes.js';
import recordRoutes    from './modules/records/records.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import errorHandler    from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Finance Dashboard API! 🚀',
    docs: 'Check the GitHub repository for API documentation.',
  });
});
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth',      authRoutes);
app.use('/users',     userRoutes);
app.use('/records',   recordRoutes);
app.use('/dashboard', dashboardRoutes);

// Global error handler — must be last
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port} [${env.nodeEnv}]`);
});

export default app;