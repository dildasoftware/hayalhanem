/**
 * @module app
 * HayalHanem Express.js uygulaması. Dinlemez ve zamanlanmış iş başlatmaz; iki yerden kullanılır:
 * sürekli çalışan sunucu (index.ts) ve Next.js içindeki /api (apps/web/pages/api).
 *
 * Sorumluluklar (SRP - tek bir dosya, tek bir bağlama noktası):
 * - Ortam yapılandırmasını yükle ve doğrula
 * - Güvenlik ve yardımcı middleware'leri kur
 * - API route handler'larını /api prefix'i altında kaydet
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { logger } from './utils/logger';
import { apiRateLimiter } from './middleware/rateLimiter';

// ─── Route Import'ları ────────────────────────────────────────────────────────
import authRoutes from './routes/auth';
import dreamRoutes from './routes/dreams';
import inspirationRoutes from './routes/inspirations';
import subscribeRoutes from './routes/subscribe';
import webhookRoutes from './routes/webhooks';
import adminRoutes from './routes/admin';
import intentionRoutes from './routes/intentions';
import journalRoutes from './routes/journal';
import householdRoutes from './routes/household';
import ramadanRoutes from './routes/ramadan';
import giftRoutes from './routes/gifts';
import pushRoutes from './routes/push';
import cronRoutes from './routes/cron';

// ─── Express Uygulaması ───────────────────────────────────────────────────────

const app = express();

// Proxy arkasında req.ip gerçek ziyaretçi IP'si olsun (rate limiter buna dayanır)
app.set('trust proxy', env.TRUST_PROXY);

// ─── Global Middleware ────────────────────────────────────────────────────────

// Güvenlik başlıkları (helmet varsayılanları + CSP frontend'e bırakıldı)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  }),
);

// CORS — yalnızca izin verilen origin'lere
app.use(
  cors({
    origin: [env.APP_URL, 'http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  }),
);

// Body parsing (en uzun metin 10.000 karakter)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// HTTP request logging
const morganFormat = env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message: string) => {
        logger.debug(message.trim());
      },
    },
  }),
);

// Global rate limiter (tüm /api altı)
app.use('/api', apiRateLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────────

/**
 * GET /api/health
 * Load balancer ve monitoring için sağlık kontrolü.
 * Auth gerektirmez — public endpoint.
 */
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.NODE_ENV,
    },
  });
});

// ─── API Route'ları ───────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/dreams', dreamRoutes);         // GET /api/dreams/stats dahil
app.use('/api/inspirations', inspirationRoutes);
app.use('/api/subscribe', subscribeRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/intentions', intentionRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/household', householdRoutes);
app.use('/api/ramadan', ramadanRoutes);
app.use('/api/gifts', giftRoutes);
app.use('/api/push', pushRoutes);
app.use('/api/cron', cronRoutes);

// ─── 404 Catch-All ───────────────────────────────────────────────────────────

app.use('/api/*', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Bu API endpoint bulunamadı.',
  });
});

// ─── Global Hata Handler ─────────────────────────────────────────────────────

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    logger.error('Unhandled error', err);
    res.status(500).json({
      success: false,
      // Production'da stack trace sızdırılmaz
      error:
        env.NODE_ENV === 'production'
          ? 'Sunucuda beklenmeyen bir hata oluştu.'
          : err.message,
    });
  },
);

export default app;
