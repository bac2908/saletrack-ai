import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import agenciesRoutes from './routes/agencies.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import salesRoutes from './routes/sales.routes.js';
import trackRecordsRoutes from './routes/trackRecords.routes.js';

const app = express();

app.use(
  cors({
    credentials: true,
    origin: env.CORS_ORIGINS,
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'SaleTrack AI backend is running',
  });
});

app.use('/api/sales', salesRoutes);
app.use('/api/agencies', agenciesRoutes);
app.use('/api/track-records', trackRecordsRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

export default app;
