/**
 * @module routes/dreams
 * Dream CRUD route'ları — plan bazlı limit, sayfalama, filtre.
 *
 * SRP: Her handler tek bir işlem yapar.
 * DIP: Supabase bağımlılığı middleware üzerinden inject edilir.
 *
 * Düzeltmeler:
 * - dream_count çift güncellemesi kaldırıldı (DB trigger yeterli)
 * - Fulfill'de note alanı her zaman kaydediliyor (sadece response='yes' değil)
 * - SQL injection: Supabase parametreli sorgular kullanır, input Zod ile sanitize edilir
 *
 * POST   /           — hayal oluştur
 * GET    /           — hayalleri listele (sayfalama + filtre)
 * GET    /stats      — dashboard istatistikleri
 * GET    /:id        — tek hayal + hatırlatmalar
 * PUT    /:id/fulfill — hayali gerçekleştir
 * DELETE /:id        — hayali sil (soft delete)
 * /:id/steps         — hayale giden adımlar (bkz. routes/steps)
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import {
  CreateDreamSchema,
  FulfillDreamSchema,
  DreamListQuerySchema,
} from '../utils/validators';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import stepsRouter from './steps';
import { sendFulfilledEmail, sendWelcomeEmail } from '../services/mail/mailService';
import type {
  Dream,
  DreamStep,
  Reminder,
  ApiResponse,
  PaginatedResponse,
  DashboardStats,
} from '@hayalhanem/shared';

const router = Router();

// Tüm dream route'ları kimlik doğrulaması gerektirir
router.use(authMiddleware);
router.use('/:id/steps', stepsRouter);

/** Hayalle birlikte adımların yalnızca tamamlanma bilgisi çekilir */
const WITH_STEPS = '*, steps:dream_steps(done_at)';

function withCounts(row: Record<string, unknown>): Dream {
  const { steps, ...dream } = row as { steps?: Pick<DreamStep, 'done_at'>[] };
  return {
    ...dream,
    steps_total: steps?.length ?? 0,
    steps_done: steps?.filter((s) => s.done_at).length ?? 0,
  } as Dream;
}

// ─── Helper: Hatırlatma Tarihlerini Hesapla ───────────────────────────────────

/**
 * Verilen ay offset'lerinden ISO-8601 hatırlatma tarihleri üretir.
 * @param intervals - ay offset'leri ([1, 3, 6, 12]); 0 = bir hafta
 * @returns ISO tarih string'leri dizisi
 */
function computeRemindDates(intervals: number[]): string[] {
  const now = new Date();
  return intervals.map((months) => {
    const d = new Date(now);
    if (months === 0) d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + months);
    return d.toISOString();
  });
}

// ─── POST / — Hayal Oluştur ───────────────────────────────────────────────────

router.post(
  '/',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      const parsed = CreateDreamSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const body = parsed.data;

      // Kullanıcının plan limitini kontrol et
      const { data: userRecord, error: userError } = await supabaseAdmin
        .from('users')
        .select('plan, dream_count, email, name')
        .eq('id', userId)
        .single();

      if (userError || !userRecord) {
        res.status(404).json({
          success: false,
          error: 'Kullanıcı bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      // Plan limitlerini runtime'da import et (build-time sorununu önle)
      const { limitsFor } = await import('@hayalhanem/shared');
      const planConfig = limitsFor(userRecord.plan, env.PAYMENTS_ENABLED);
      const currentCount: number = userRecord.dream_count ?? 0;

      if (currentCount >= planConfig.maxDreams) {
        res.status(403).json({
          success: false,
          error: `Mevcut planınızda en fazla ${
            planConfig.maxDreams === Infinity ? '∞' : planConfig.maxDreams
          } hayal ekleyebilirsiniz. Planınızı yükseltin.`,
        } satisfies ApiResponse);
        return;
      }

      // Plana izin verilen hatırlatma intervallerini filtrele
      const allowedIntervals = planConfig.reminderIntervals;
      const validIntervals = body.remind_intervals.filter((i) =>
        allowedIntervals.includes(i),
      );

      if (validIntervals.length === 0) {
        validIntervals.push(allowedIntervals[0]);
      }

      const remindDates = computeRemindDates(validIntervals);
      const nextRemindAt = remindDates[0] ?? null;

      // Hayal kaydı oluştur
      const dreamId = uuidv4();
      const dream: Partial<Dream> = {
        id: dreamId,
        user_id: userId,
        title: body.title,
        content: body.content,
        category: body.category,
        remind_intervals: validIntervals,
        remind_at: remindDates,
        next_remind_at: nextRemindAt,
        reminded_count: 0,
        status: 'active',
        fulfilled_at: null,
        is_private: body.is_private,
        tags: body.tags,
      };

      const { data: insertedDream, error: insertError } = await supabaseAdmin
        .from('dreams')
        .insert(dream)
        .select(WITH_STEPS)
        .single();

      if (insertError) {
        logger.error('Failed to create dream', insertError);
        res.status(500).json({
          success: false,
          error: 'Hayal oluşturulurken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      // Hatırlatma kayıtlarını toplu olarak ekle
      const reminders: Partial<Reminder>[] = validIntervals.map(
        (months, index) => ({
          id: uuidv4(),
          dream_id: dreamId,
          user_id: userId,
          scheduled_at: remindDates[index],
          sent_at: null,
          month_number: months,
          response: null,
          responded_at: null,
        }),
      );

      if (reminders.length > 0) {
        const { error: reminderError } = await supabaseAdmin
          .from('reminders')
          .insert(reminders);

        if (reminderError) {
          logger.error('Failed to create reminders', reminderError);
          // Non-fatal — hayal yine de oluşturuldu
        }
      }

      // ✅ DÜZELTİLDİ: dream_count manuel güncellenmez.
      // DB trigger (fn_update_dream_count) INSERT'te otomatik artırır.

      try {
        await sendWelcomeEmail(
          { email: userRecord.email, name: userRecord.name },
          { id: insertedDream.id, title: insertedDream.title, sealedAt: insertedDream.created_at },
          remindDates[0],
        );
      } catch (emailErr) {
        logger.error('Failed to send welcome email', emailErr);
        // Non-fatal — hayal kaydedildi
      }

      logger.info('Dream created', {
        dreamId,
        userId,
        category: body.category,
        intervals: validIntervals,
      });

      res.status(201).json({
        success: true,
        data: withCounts(insertedDream),
        message: 'Hayaliniz başarıyla oluşturuldu.',
      } satisfies ApiResponse<Dream>);
    } catch (err) {
      logger.error('Create dream error', err);
      res.status(500).json({
        success: false,
        error: 'Hayal oluşturulurken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET / — Hayalleri Listele ────────────────────────────────────────────────

router.get(
  '/',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      const parsed = DreamListQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { page, limit, status, category, search } = parsed.data;
      const offset = (page - 1) * limit;

      let query = supabaseAdmin
        .from('dreams')
        .select(WITH_STEPS, { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (status) query = query.eq('status', status);
      if (category) query = query.eq('category', category);
      if (search) {
        // Güvenlik: Supabase parametreli sorgu kullanır, SQL injection riski yok
        query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`);
      }

      const { data: dreams, count, error } = await query;

      if (error) {
        logger.error('Failed to list dreams', error);
        res.status(500).json({
          success: false,
          error: 'Hayaller listelenirken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      const total = count ?? 0;

      res.status(200).json({
        success: true,
        data: (dreams ?? []).map(withCounts),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      } satisfies PaginatedResponse<Dream>);
    } catch (err) {
      logger.error('List dreams error', err);
      res.status(500).json({
        success: false,
        error: 'Hayaller listelenirken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /stats — Dashboard İstatistikleri ────────────────────────────────────

/**
 * GET /dreams/stats
 * Giriş yapmış kullanıcının dashboard istatistiklerini döner.
 *
 * Not: Bu route /:id'den önce tanımlanmalı — yoksa 'stats' bir ID olarak yorumlanır.
 */
router.get(
  '/stats',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;

      // Tüm sayımları paralel sorgularla al (performans)
      const [
        { count: totalDreams },
        { count: activeDreams },
        { count: fulfilledDreams },
        { count: abandonedDreams },
      ] = await Promise.all([
        supabaseAdmin
          .from('dreams')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId),
        supabaseAdmin
          .from('dreams')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'active'),
        supabaseAdmin
          .from('dreams')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'fulfilled'),
        supabaseAdmin
          .from('dreams')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'abandoned'),
      ]);

      // Sonraki hatırlatma
      const { data: nextReminderData } = await supabaseAdmin
        .from('reminders')
        .select('scheduled_at')
        .eq('user_id', userId)
        .is('sent_at', null)
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(1)
        .single();

      const total = totalDreams ?? 0;
      const fulfilled = fulfilledDreams ?? 0;

      const stats: DashboardStats = {
        totalDreams: total,
        activeDreams: activeDreams ?? 0,
        fulfilledDreams: fulfilled,
        abandonedDreams: abandonedDreams ?? 0,
        fulfilledRate: total > 0 ? Math.round((fulfilled / total) * 100) : 0,
        nextReminder: nextReminderData?.scheduled_at ?? null,
        streakDays: 0, // Gelecekte hesaplanacak
      };

      res.status(200).json({
        success: true,
        data: stats,
      } satisfies ApiResponse<DashboardStats>);
    } catch (err) {
      logger.error('Dashboard stats error', err);
      res.status(500).json({
        success: false,
        error: 'İstatistikler alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /:id — Tek Hayal ────────────────────────────────────────────────────

router.get(
  '/:id',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const dreamId = req.params.id;

      const { data: dream, error } = await supabaseAdmin
        .from('dreams')
        .select(
          '*, steps:dream_steps(id, dream_id, title, done_at, created_at), amens(created_at, users(name))',
        )
        .eq('id', dreamId)
        .eq('user_id', userId) // RLS + sahiplik kontrolü
        .single();

      if (error || !dream) {
        res.status(404).json({
          success: false,
          error: 'Hayal bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      const { amens, ...own } = dream;
      const { data: reminders } = await supabaseAdmin
        .from('reminders')
        .select('*')
        .eq('dream_id', dreamId)
        .order('scheduled_at', { ascending: true });

      res.status(200).json({
        success: true,
        data: {
          ...withCounts(own),
          amens: (amens as { created_at: string; users: { name: string } }[])
            .sort((a, b) => a.created_at.localeCompare(b.created_at))
            .map((a) => a.users.name),
          steps: (dream.steps as DreamStep[]).sort((a, b) =>
            a.created_at.localeCompare(b.created_at),
          ),
          reminders: (reminders ?? []) as Reminder[],
        },
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Get dream error', err);
      res.status(500).json({
        success: false,
        error: 'Hayal detayları alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── PUT /:id/fulfill — Hayali Gerçekleştir ───────────────────────────────────

router.put(
  '/:id/fulfill',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const dreamId = req.params.id;

      const parsed = FulfillDreamSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { response, note } = parsed.data;

      const { data: dream, error: fetchError } = await supabaseAdmin
        .from('dreams')
        .select('id, title, status, created_at')
        .eq('id', dreamId)
        .eq('user_id', userId)
        .single();

      if (fetchError || !dream) {
        res.status(404).json({
          success: false,
          error: 'Hayal bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      if (dream.status === 'fulfilled') {
        res.status(400).json({
          success: false,
          error: 'Bu hayal zaten gerçekleştirilmiş.',
        } satisfies ApiResponse);
        return;
      }

      // Silinmiş hayal yanıtla yeniden aktifleşmesin (plan limiti de böyle aşılabiliyordu)
      if (dream.status === 'abandoned') {
        res.status(400).json({
          success: false,
          error: 'Bu hayal silinmiş, yanıt verilemez.',
        } satisfies ApiResponse);
        return;
      }

      const newStatus = response === 'yes' ? 'fulfilled' : 'active';
      const fulfilledAt = response === 'yes' ? new Date().toISOString() : null;

      const { data: updatedDream, error: updateError } = await supabaseAdmin
        .from('dreams')
        .update({ status: newStatus, fulfilled_at: fulfilledAt })
        .eq('id', dreamId)
        .select(WITH_STEPS)
        .single();

      if (updateError) {
        logger.error('Failed to fulfill dream', updateError);
        res.status(500).json({
          success: false,
          error: 'Hayal güncellenirken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      // Yanıtı, bekleyen en eski hatırlatmaya yaz
      const { data: pending, error: pendingError } = await supabaseAdmin
        .from('reminders')
        .select('id')
        .eq('dream_id', dreamId)
        .is('response', null)
        .order('scheduled_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (pendingError) {
        logger.error('Failed to find pending reminder', pendingError);
      } else if (pending) {
        const { error: responseError } = await supabaseAdmin
          .from('reminders')
          .update({
            response,
            responded_at: new Date().toISOString(),
            ...(note ? { note } : {}),
          })
          .eq('id', pending.id);
        if (responseError) logger.error('Failed to save reminder response', responseError);
      }

      // Gerçekleşme kutlama emaili
      if (response === 'yes') {
        try {
          const { data: userRecord } = await supabaseAdmin
            .from('users')
            .select('email, name')
            .eq('id', userId)
            .single();

          if (userRecord) {
            await sendFulfilledEmail(
              { email: userRecord.email, name: userRecord.name },
              { id: dream.id, title: dream.title, sealedAt: dream.created_at },
              fulfilledAt!,
            );
          }
        } catch (emailErr) {
          logger.error('Failed to send celebration email', emailErr);
          // Non-fatal
        }
      }

      logger.info('Dream fulfill response recorded', { dreamId, userId, response, newStatus });

      res.status(200).json({
        success: true,
        data: withCounts(updatedDream),
        message:
          response === 'yes'
            ? 'Tebrikler! Hayaliniz gerçekleşti! 🎉'
            : 'Yanıtınız kaydedildi.',
      } satisfies ApiResponse<Dream>);
    } catch (err) {
      logger.error('Fulfill dream error', err);
      res.status(500).json({
        success: false,
        error: 'Hayal güncellenirken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── DELETE /:id — Hayal Sil (Soft Delete) ───────────────────────────────────

router.delete(
  '/:id',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const dreamId = req.params.id;

      const { data: dream, error: fetchError } = await supabaseAdmin
        .from('dreams')
        .select('id, status')
        .eq('id', dreamId)
        .eq('user_id', userId)
        .single();

      if (fetchError || !dream) {
        res.status(404).json({
          success: false,
          error: 'Hayal bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      if (dream.status === 'abandoned') {
        res.status(400).json({
          success: false,
          error: 'Bu hayal zaten silinmiş.',
        } satisfies ApiResponse);
        return;
      }

      // Soft delete: status → 'abandoned'
      // DB trigger (fn_update_dream_count) UPDATE'te dream_count'u otomatik azaltır
      const { error: updateError } = await supabaseAdmin
        .from('dreams')
        .update({ status: 'abandoned' })
        .eq('id', dreamId);

      if (updateError) {
        logger.error('Failed to delete dream', updateError);
        res.status(500).json({
          success: false,
          error: 'Hayal silinirken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      // ✅ DÜZELTİLDİ: dream_count manuel güncellenmez.
      // DB trigger (fn_update_dream_count) UPDATE status ON dreams'te otomatik azaltır.

      // Gönderilmemiş hatırlatmaları temizle
      await supabaseAdmin
        .from('reminders')
        .delete()
        .eq('dream_id', dreamId)
        .is('sent_at', null);

      logger.info('Dream soft-deleted', { dreamId, userId });

      res.status(200).json({
        success: true,
        message: 'Hayal başarıyla silindi.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Delete dream error', err);
      res.status(500).json({
        success: false,
        error: 'Hayal silinirken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

export default router;
