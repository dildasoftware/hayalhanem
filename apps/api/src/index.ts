/**
 * @module index
 * HayalHanem Express.js API sunucusu — ana giriş noktası.
 *
 * Sorumluluklar (SRP - tek bir dosya, tek bir bağlama noktası):
 * - Ortam yapılandırmasını yükle ve doğrula
 * - Güvenlik ve yardımcı middleware'leri kur
 * - API route handler'larını /api prefix'i altında kaydet
 * - Tüm cron job'larını başlat (referanslarını sakla)
 * - Belirlenen portta dinle
 * - SIGTERM / SIGINT sinyallerinde graceful shutdown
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

// ─── Cron Import'ları ─────────────────────────────────────────────────────────
import { initReminderCron, stopReminderCron } from './services/cron/reminderCron';
import { initInspirationCron, stopInspirationCron } from './services/cron/inspirationCron';
import { initRenewalCron, stopRenewalCron } from './services/cron/renewalCron';

import { initIntentionCron, stopIntentionCron } from './services/cron/intentionCron';
import { initLetterCron, stopLetterCron } from './services/cron/letterCron';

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

// Body parsing (10 MB limit — makul büyüklük)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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

// ─── Sunucu Başlatma ──────────────────────────────────────────────────────────

const PORT = env.API_PORT;

const server = app.listen(PORT, () => {
  logger.info(`🚀 HayalHanem API server running on port ${PORT}`);
  logger.info(`   Environment : ${env.NODE_ENV}`);
  logger.info(`   API URL     : ${env.API_URL}`);
  logger.info(`   App URL     : ${env.APP_URL}`);

  // ✅ DÜZELTİLDİ: Cron referansları saklanıyor (graceful shutdown için)
  try {
    initReminderCron();
    initInspirationCron();
    initRenewalCron();
    initIntentionCron();
    initLetterCron();
    logger.info('✅ All cron jobs initialised');
  } catch (cronErr) {
    logger.error('Failed to initialise cron jobs', cronErr);
  }
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

/**
 * SIGTERM ve SIGINT sinyallerinde graceful shutdown.
 * - Önce cron job'ları durdurur
 * - Sonra HTTP sunucusunu kapatır (bekleyen istekler tamamlanır)
 * - 10 saniye sonra zorla kapatır
 */
function gracefulShutdown(signal: string): void {
  logger.info(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

  // ✅ Cron job'ları durdur
  stopReminderCron();
  stopInspirationCron();
  stopRenewalCron();
  stopIntentionCron();
  stopLetterCron();
  logger.info('✅ Cron jobs stopped');

  server.close((err) => {
    if (err) {
      logger.error('Error during server close', err);
      process.exit(1);
    }

    logger.info('✅ HTTP server closed. Goodbye!');
    process.exit(0);
  });

  // 10 saniye sonra zorla kapat
  setTimeout(() => {
    logger.error('⚠️ Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled Promise rejection', reason);
});

process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught exception', err);
  gracefulShutdown('uncaughtException');
});

export default app;
