import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { requireAuth } from './middlewares/auth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import agenciesRoutes from './routes/agencies.routes.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import salesRoutes from './routes/sales.routes.js';
import trackRecordsRoutes from './routes/trackRecords.routes.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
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

app.use('/api/auth', authRoutes);
app.use('/api/sales', requireAuth, salesRoutes);
app.use('/api/agencies', requireAuth, agenciesRoutes);
app.use('/api/track-records', requireAuth, trackRecordsRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

export default app;
