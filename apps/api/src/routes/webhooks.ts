/**
 * @module routes/webhooks
 * iyzico ödeme sonuçları.
 *
 * POST /iyzico/callback — ödeme formundan sonra kullanıcının TARAYICISI gelir.
 *                         İmza taşımaz; sonuç iyzico'ya sorulur, kullanıcı siteye yönlendirilir.
 * POST /iyzico          — iyzico SUNUCUSUNUN bildirimi. İmzası doğrulanır.
 *                         Tarayıcı yarıda kapansa bile ödeme buradan işlenir.
 */

import { Router, Request, Response } from 'express';
import { env } from '../config/env';
import { iyzicoWebhookSignature } from '../middleware/webhookSignature';
import { processPayment } from '../services/iyzico/paymentService';
import { asyncHandler } from '../utils/http';
import { logger } from '../utils/logger';

const router = Router();

router.post('/iyzico/callback', async (req: Request, res: Response): Promise<void> => {
  const { token } = req.body as { token?: string };
  let outcome = 'hata';
  try {
    if (token) outcome = (await processPayment(token)) ? 'basarili' : 'basarisiz';
  } catch (err) {
    // Ödeme alınmış olabilir: "başarısız" demek yanlış olur, webhook tamamlayacak
    logger.error('Payment callback failed', err);
    outcome = 'bekliyor';
  }
  res.redirect(303, new URL(`/abonelik?odeme=${outcome}`, env.APP_URL).toString());
});

router.post(
  '/iyzico',
  iyzicoWebhookSignature,
  asyncHandler(async (req, res) => {
    const { token, status } = req.body as { token: string; status?: string };
    if (status === 'SUCCESS') await processPayment(token);
    // Beklenmeyen hatada asyncHandler 500 döner; iyzico 2xx alana kadar yeniden dener
    res.status(200).json({ success: true });
  }),
);

export default router;
