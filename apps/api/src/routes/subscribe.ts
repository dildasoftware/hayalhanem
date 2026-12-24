/**
 * @module routes/subscribe
 * Subscription management routes — checkout, status, cancellation.
 *
 * POST /           — create an Iyzico checkout form
 * GET  /status     — check current subscription status
 * POST /cancel     — cancel active subscription
 */

import { Router, Request, Response } from 'express';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { SubscribeSchema } from '../utils/validators';
import { logger } from '../utils/logger';
import {
  createCheckoutForm,
  cancelSubscription,
} from '../services/iyzico/iyzicoService';
import type { ApiResponse, Subscription } from '@hayalhanem/shared';

const router = Router();

// All subscription routes require authentication
router.use(authMiddleware);

// ─── POST / — Create Checkout ────────────────────────────────────

/**
 * POST /subscribe
 * Initiates an Iyzico checkout for the selected plan and billing cycle.
 * Returns the checkout form HTML/URL for the client to render.
 */
router.post(
  '/',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      const parsed = SubscribeSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { plan, billing_cycle } = parsed.data;

      // Fetch user for checkout form
      const { data: userRecord, error: userError } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userError || !userRecord) {
        res.status(404).json({
          success: false,
          error: 'Kullanıcı bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      // Check if user already has an active subscription
      const { data: existingSub } = await supabaseAdmin
        .from('subscriptions')
        .select('id, status, plan')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (existingSub) {
        res.status(400).json({
          success: false,
          error: `Zaten aktif bir ${existingSub.plan} aboneliğiniz bulunmaktadır. Önce mevcut aboneliğinizi iptal edin.`,
        } satisfies ApiResponse);
        return;
      }

      // Create Iyzico checkout
      const checkoutResult = await createCheckoutForm(
        {
          id: userId,
          email: userRecord.email,
          name: userRecord.name,
        },
        plan,
        billing_cycle,
      );

      logger.info('Checkout form created', {
        userId,
        plan,
        billing_cycle,
      });

      res.status(200).json({
        success: true,
        data: {
          checkoutFormContent: checkoutResult.checkoutFormContent,
          token: checkoutResult.token,
          tokenExpireTime: checkoutResult.tokenExpireTime,
        },
        message: 'Ödeme formu oluşturuldu.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Create checkout error', err);
      res.status(500).json({
        success: false,
        error: 'Ödeme formu oluşturulurken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /status — Subscription Status ───────────────────────────

/**
 * GET /subscribe/status
 * Returns the authenticated user's current subscription details.
 */
router.get(
  '/status',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      // Get the latest subscription (active first, then by date)
      const { data: subscription, error } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !subscription) {
        // No subscription — user is on free plan
        const { data: userRecord } = await supabaseAdmin
          .from('users')
          .select('plan, plan_expires_at')
          .eq('id', userId)
          .single();

        res.status(200).json({
          success: true,
          data: {
            plan: userRecord?.plan ?? 'free',
            status: 'expired',
            subscription: null,
          },
        } satisfies ApiResponse);
        return;
      }

      // Check if subscription has expired
      if (
        subscription.status === 'active' &&
        subscription.end_date &&
        new Date(subscription.end_date) < new Date()
      ) {
        // Mark as expired
        await supabaseAdmin
          .from('subscriptions')
          .update({ status: 'expired' })
          .eq('id', subscription.id);

        await supabaseAdmin
          .from('users')
          .update({ plan: 'free', plan_expires_at: null })
          .eq('id', userId);

        subscription.status = 'expired';
      }

      res.status(200).json({
        success: true,
        data: {
          plan: subscription.plan,
          status: subscription.status,
          subscription: subscription as Subscription,
        },
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Get subscription status error', err);
      res.status(500).json({
        success: false,
        error: 'Abonelik durumu alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── POST /cancel — Cancel Subscription ──────────────────────────

/**
 * POST /subscribe/cancel
 * Cancels the user's active subscription.
 * The subscription remains usable until the current period ends.
 */
router.post(
  '/cancel',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      // Find active subscription
      const { data: subscription, error } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (error || !subscription) {
        res.status(404).json({
          success: false,
          error: 'Aktif bir abonelik bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      // Cancel in Iyzico if there's a reference code
      if (subscription.iyzico_subscription_reference_code) {
        try {
          await cancelSubscription(
            subscription.iyzico_subscription_reference_code,
          );
        } catch (iyzicoErr) {
          logger.error('Iyzico cancellation failed', iyzicoErr);
          // Continue with local cancellation even if Iyzico fails
        }
      }

      // Update subscription status
      const now = new Date().toISOString();
      await supabaseAdmin
        .from('subscriptions')
        .update({
          status: 'cancelled',
          cancelled_at: now,
        })
        .eq('id', subscription.id);

      // Update user plan (keep current plan until end_date)
      if (subscription.end_date) {
        await supabaseAdmin
          .from('users')
          .update({
            plan_expires_at: subscription.end_date,
          })
          .eq('id', userId);
      } else {
        // No end date — revert to free immediately
        await supabaseAdmin
          .from('users')
          .update({ plan: 'free', plan_expires_at: null })
          .eq('id', userId);
      }

      logger.info('Subscription cancelled', {
        userId,
        subscriptionId: subscription.id,
        plan: subscription.plan,
      });

      res.status(200).json({
        success: true,
        message: 'Aboneliğiniz iptal edildi. Mevcut döneminiz sonuna kadar hizmetleriniz devam edecektir.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Cancel subscription error', err);
      res.status(500).json({
        success: false,
        error: 'Abonelik iptal edilirken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

export default router;
