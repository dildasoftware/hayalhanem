/**
 * @module index
 * Sürekli çalışan API sunucusu: uygulamayı dinletir, zamanlanmış işleri başlatır,
 * SIGTERM / SIGINT gelince düzgünce kapanır.
 */

import app from './app';
import { env } from './config/env';
import { logger } from './utils/logger';

// ─── Cron Import'ları ─────────────────────────────────────────────────────────
import { initReminderCron, stopReminderCron } from './services/cron/reminderCron';
import { initInspirationCron, stopInspirationCron } from './services/cron/inspirationCron';
import { initRenewalCron, stopRenewalCron } from './services/cron/renewalCron';

import { initIntentionCron, stopIntentionCron } from './services/cron/intentionCron';
import { initLetterCron, stopLetterCron } from './services/cron/letterCron';
import { initLanternCron, stopLanternCron } from './services/cron/lanternCron';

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
    initLanternCron();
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
  stopLanternCron();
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
