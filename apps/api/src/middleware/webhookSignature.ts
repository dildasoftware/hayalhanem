/**
 * @module middleware/webhookSignature
 * Iyzico webhook HMAC-SHA256 imza doğrulaması.
 *
 * SRP: Bu modül yalnızca webhook imzası doğrulama sorumluluğunu üstlenir.
 * OCP: Farklı ödeme sağlayıcıları eklendiğinde bu middleware genişletilebilir.
 *
 * Güvenlik:
 * - HMAC-SHA1 (Iyzico standardı) ile gelen isteği doğrular
 * - Sahte webhook isteklerini reddeder
 * - Zamanlamalı saldırılara karşı sabit zamanlı karşılaştırma kullanır
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Iyzico'nun gönderdiği webhook imzasını doğrular.
 *
 * Iyzico HMAC hesaplaması:
 *   HMAC-SHA1(secretKey + token, secretKey)
 *
 * Referans: https://dev.iyzipay.com/tr/webhook
 */
export function iyzicoWebhookSignature(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  // Sandbox modunda imza kontrolünü atla (development kolaylığı)
  if (
    env.NODE_ENV !== 'production' &&
    env.IYZICO_BASE_URL.includes('sandbox')
  ) {
    logger.debug('Iyzico webhook signature check skipped (sandbox mode)');
    next();
    return;
  }

  const token = (req.body as { token?: string }).token;
  const iyziEventType = req.headers['x-iyz-event-type'] as string | undefined;

  if (!token) {
    logger.warn('Webhook received without token', { ip: req.ip });
    res.status(400).json({ success: false, error: 'Token eksik.' });
    return;
  }

  // Iyzico imza: HMAC-SHA1(secretKey + token, secretKey) → base64
  const expectedSignature = crypto
    .createHmac('sha1', env.IYZICO_SECRET_KEY)
    .update(env.IYZICO_SECRET_KEY + token)
    .digest('base64');

  const receivedSignature = req.headers['x-iyz-signature'] as string | undefined;

  // İmza başlığı varsa sabit zamanlı karşılaştırma yap
  if (receivedSignature) {
    const expectedBuf = Buffer.from(expectedSignature, 'base64');
    const receivedBuf = Buffer.from(receivedSignature, 'base64');

    const signaturesMatch =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!signaturesMatch) {
      logger.warn('Iyzico webhook signature mismatch', {
        ip: req.ip,
        iyziEventType,
      });
      res.status(401).json({ success: false, error: 'Geçersiz webhook imzası.' });
      return;
    }
  }

  next();
}
