/**
 * @module middleware/webhookSignature
 * iyzico webhook imzası (X-IYZ-SIGNATURE-V3, ödeme formu biçimi).
 *
 * HMAC-SHA256(secretKey + iyziEventType + iyziPaymentId + token +
 *             paymentConversationId + status, anahtar: secretKey) → hex
 *
 * İmza başlığının gelmesi için iyzico hesabında özelliğin açtırılması gerekir.
 * Kaynak: https://docs.iyzico.com/en/advanced/webhook
 */

import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface IyzicoWebhookBody {
  token?: string;
  status?: string;
  iyziEventType?: string;
  iyziPaymentId?: string | number;
  paymentConversationId?: string;
}

export function computeSignatureV3(body: IyzicoWebhookBody, secretKey: string): string {
  const payload = [
    secretKey,
    body.iyziEventType,
    body.iyziPaymentId,
    body.token,
    body.paymentConversationId,
    body.status,
  ].join('');
  return crypto.createHmac('sha256', secretKey).update(payload).digest('hex');
}

export function iyzicoWebhookSignature(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as IyzicoWebhookBody;
  const received = req.header('x-iyz-signature-v3')?.toLowerCase() ?? '';
  const expected = computeSignatureV3(body, env.IYZICO_SECRET_KEY);

  const valid =
    !!body.token &&
    received.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));

  if (!valid) {
    logger.warn('iyzico webhook signature invalid or missing', { ip: req.ip });
    res.status(401).json({ success: false, error: 'Geçersiz webhook imzası.' });
    return;
  }
  next();
}
