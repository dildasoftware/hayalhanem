/**
 * @module routes/push
 * Telefon bildirimi aboneliği.
 *
 * GET    /key — tarayıcının abone olurken kullandığı açık anahtar (kapalıysa null)
 * POST   /    — bu cihazı ekle
 * DELETE /    — bu cihazı çıkar
 */

import { Router } from 'express';
import { z } from 'zod';
import type { ApiResponse } from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { isPushService, pushReady, sendPush } from '../services/push';
import { asyncHandler, HttpError, parseBody } from '../utils/http';

const router = Router();
const MAX_DEVICES = 10;

const Endpoint = z
  .string()
  .max(1000)
  .refine(isPushService, 'Bu tarayıcının bildirim servisi desteklenmiyor.');
const SubscribeSchema = z.object({
  endpoint: Endpoint,
  p256dh: z.string().min(1).max(200),
  auth: z.string().min(1).max(100),
  /** Kullanıcı düğmeye yeni bastı; deneme bildirimi gönder */
  greet: z.boolean().default(false),
});

router.get('/key', (_req, res) => {
  res.json({
    success: true,
    data: pushReady ? env.VAPID_PUBLIC_KEY : null,
  } satisfies ApiResponse<string | null>);
});

router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { greet, ...device } = parseBody(SubscribeSchema, req);

    const { count, error: countError } = await supabaseAdmin
      .from('push_subscriptions')
      .select('endpoint', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('endpoint', device.endpoint);
    if (countError) throw countError;
    if ((count ?? 0) >= MAX_DEVICES)
      throw new HttpError(400, `En fazla ${MAX_DEVICES} cihaza bildirim gönderebiliriz.`);

    // Aynı cihazda başka hesap açıldıysa bildirimler artık yeni hesaba gelir
    const { error } = await supabaseAdmin
      .from('push_subscriptions')
      .upsert({ ...device, user_id: userId });
    if (error) throw error;

    if (greet)
      await sendPush(userId, {
        title: 'Bildirimler açıldı',
        body: 'Mektubun döndüğünde sana buradan haber vereceğiz.',
        path: '/dashboard',
        tag: 'hosgeldin',
      });
    res.status(201).json({ success: true } satisfies ApiResponse);
  }),
);

router.delete(
  '/',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { endpoint } = parseBody(z.object({ endpoint: Endpoint }), req);
    const { error } = await supabaseAdmin
      .from('push_subscriptions')
      .delete()
      .eq('endpoint', endpoint)
      .eq('user_id', req.user!.id);
    if (error) throw error;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

export default router;
