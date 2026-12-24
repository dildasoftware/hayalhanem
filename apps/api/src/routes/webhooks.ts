/**
 * @module routes/webhooks
 * Iyzico ödeme webhook handler'ı.
 *
 * Güvenlik:
 * - HMAC-SHA1 imza doğrulaması (iyzicoWebhookSignature middleware)
 * - Idempotency: aynı token iki kez işlenmez
 * - Rate limiting yok — Iyzico IP'leri güvenilir (sandbox'ta bypass)
 *
 * SRP: Webhook işleme mantığı iyzicoService'e delege edildi.
 */

import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../middleware/auth';
import { iyzicoWebhookSignature } from '../middleware/webhookSignature';
import { logger } from '../utils/logger';
import { handleWebhook } from '../services/iyzico/iyzicoService';
import { v4 as uuidv4 } from 'uuid';
import type { ApiResponse } from '@hayalhanem/shared';

const router = Router();

// ─── POST /iyzico — Iyzico Payment Webhook ───────────────────────────────────

/**
 * POST /webhooks/iyzico
 * Iyzico ödeme tamamlandığında çağrılır.
 *
 * Güvenlik kontrolleri (sırayla):
 * 1. iyzicoWebhookSignature: HMAC imzası doğrular
 * 2. Token idempotency: aynı token tekrar işlenmez
 * 3. webhookResult.success: ödeme sonucu kontrol edilir
 *
 * Not: Iyzico 200 dışı yanıt alırsa retry yapar.
 * Bu yüzden her başarısız durumda bile 200 dönülür.
 */
router.post(
  '/iyzico',
  iyzicoWebhookSignature, // ✅ İmza doğrulaması önce yapılıyor
  async (req: Request, res: Response): Promise<void> => {
    const { token } = req.body as { token?: string };

    if (!token) {
      logger.warn('Iyzico webhook called without token', { ip: req.ip });
      res.status(400).json({
        success: false,
        error: 'Token eksik.',
      } satisfies ApiResponse);
      return;
    }

    try {
      // ✅ IDEMPOTENCY: Bu token daha önce işlendi mi?
      const { data: existingSub } = await supabaseAdmin
        .from('subscriptions')
        .select('id')
        .eq('iyzico_payment_token', token)
        .maybeSingle();

      if (existingSub) {
        logger.info('Iyzico webhook already processed, skipping', { token: token.slice(0, 8) + '...' });
        res.status(200).json({
          success: true,
          message: 'Already processed.',
        } satisfies ApiResponse);
        return;
      }

      // Ödeme sonucunu Iyzico'dan doğrula ve al
      const webhookResult = await handleWebhook({ token });

      if (!webhookResult.success) {
        logger.warn('Iyzico payment failed', {
          token: token.slice(0, 8) + '...',
          error: webhookResult.errorMessage,
        });
        // 200 dön — Iyzico retry yapmasın
        res.status(200).json({
          success: false,
          error: webhookResult.errorMessage ?? 'Ödeme başarısız.',
        } satisfies ApiResponse);
        return;
      }

      const {
        userId,
        plan,
        billingCycle,
        amount,
        currency,
        subscriptionReferenceCode,
        customerReferenceCode,
      } = webhookResult;

      if (!userId) {
        logger.error('Iyzico webhook: userId could not be extracted', { token: token.slice(0, 8) + '...' });
        res.status(200).json({ success: false, error: 'UserId eksik.' } satisfies ApiResponse);
        return;
      }

      // Abonelik süresini hesapla
      const startDate = new Date();
      const endDate = new Date(startDate);
      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        endDate.setMonth(endDate.getMonth() + 1);
      }

      // Abonelik kaydını oluştur
      const subscriptionId = uuidv4();
      const { error: subError } = await supabaseAdmin
        .from('subscriptions')
        .insert({
          id: subscriptionId,
          user_id: userId,
          plan,
          status: 'active',
          iyzico_subscription_reference_code: subscriptionReferenceCode ?? null,
          iyzico_customer_reference_code: customerReferenceCode ?? null,
          iyzico_payment_token: token, // Idempotency için
          amount,
          currency: currency ?? 'TRY',
          billing_cycle: billingCycle,
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          cancelled_at: null,
        });

      if (subError) {
        logger.error('Failed to create subscription record', subError);
        res.status(200).json({
          success: false,
          error: 'Abonelik kaydı oluşturulamadı.',
        } satisfies ApiResponse);
        return;
      }

      // Kullanıcı planını güncelle
      const { error: userError } = await supabaseAdmin
        .from('users')
        .update({
          plan,
          plan_expires_at: endDate.toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (userError) {
        logger.error('Failed to update user plan after payment', userError);
        // Non-fatal — abonelik kaydı oluştu, plan senkronizasyonu cron ile düzeltilebilir
      }

      logger.info('Iyzico webhook processed', {
        userId,
        plan,
        billingCycle,
        amount,
        subscriptionId,
      });

      res.status(200).json({
        success: true,
        message: 'Webhook processed.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Iyzico webhook error', err);
      // Iyzico'nun retry yapmaması için 200 dön
      res.status(200).json({
        success: false,
        error: 'Internal processing error.',
      } satisfies ApiResponse);
    }
  },
);

export default router;
