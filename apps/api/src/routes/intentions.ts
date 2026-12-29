/**
 * @module routes/intentions
 * Tekrarlayan niyetler.
 *
 * GET    /     — niyetler + bugünkü durum ve seri
 * POST   /     — niyet ekle (plan limiti uygulanır)
 * PATCH  /:id  — düzenle, duraklat, sürdür
 * DELETE /:id  — sil (günlük yazıları korunur)
 */

import { Router } from 'express';
import {
  addDays,
  computeStreak,
  isIntentionDue,
  limitsFor,
  STREAK_WINDOW_DAYS,
  type ApiResponse,
  type Intention,
  type IntentionWithProgress,
  type PlanType,
} from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { calendarDate } from '../utils/date';
import { asyncHandler, fetchAll, HttpError, parseBody } from '../utils/http';
import { CreateIntentionSchema, UpdateIntentionSchema } from '../utils/validators';

const router = Router();
router.use(authMiddleware);

const COLUMNS =
  'id, user_id, title, note, schedule, weekday, month_day, is_active, email_prompt, created_at';

/** Plan limiti yalnızca aktif niyetleri sayar. */
async function assertActiveLimit(userId: string): Promise<void> {
  const [user, active] = await Promise.all([
    supabaseAdmin.from('users').select('plan').eq('id', userId).single(),
    supabaseAdmin
      .from('intentions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_active', true),
  ]);
  if (user.error) throw user.error;
  if (active.error) throw active.error;

  const max = limitsFor(user.data.plan as PlanType, env.PAYMENTS_ENABLED).maxIntentions;
  if ((active.count ?? 0) >= max) {
    throw new HttpError(403, `Planında aynı anda en fazla ${max} aktif niyet olabilir.`);
  }
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const today = calendarDate(env.CRON_TIMEZONE);

    const [intentions, entries] = await Promise.all([
      fetchAll((from, to) =>
        supabaseAdmin
          .from('intentions')
          .select(COLUMNS)
          .eq('user_id', userId)
          .order('created_at')
          .order('id')
          .range(from, to),
      ) as Promise<Intention[]>,
      fetchAll((from, to) =>
        supabaseAdmin
          .from('journal_entries')
          .select('intention_id, entry_date')
          .eq('user_id', userId)
          .not('intention_id', 'is', null)
          .gte('entry_date', addDays(today, -STREAK_WINDOW_DAYS))
          .order('id')
          .range(from, to),
      ),
    ]);

    const datesById = new Map<string, Set<string>>();
    for (const e of entries) {
      const dates = datesById.get(e.intention_id) ?? new Set<string>();
      datesById.set(e.intention_id, dates.add(e.entry_date));
    }

    const data = intentions.map((intention) => {
      const dates = datesById.get(intention.id) ?? new Set<string>();
      return {
        ...intention,
        due_today: intention.is_active && isIntentionDue(intention, today),
        done_today: dates.has(today),
        streak: computeStreak(intention, dates, today),
      };
    });
    res.json({ success: true, data } satisfies ApiResponse<IntentionWithProgress[]>);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const body = parseBody(CreateIntentionSchema, req);
    await assertActiveLimit(userId);

    const { data, error } = await supabaseAdmin
      .from('intentions')
      .insert({ ...body, user_id: userId })
      .select(COLUMNS)
      .single();
    if (error) throw error;
    res
      .status(201)
      .json({ success: true, data: data as Intention } satisfies ApiResponse<Intention>);
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const body = parseBody(UpdateIntentionSchema, req);

    const { data: current, error: findError } = await supabaseAdmin
      .from('intentions')
      .select('is_active')
      .eq('id', req.params.id)
      .eq('user_id', userId)
      .maybeSingle();
    if (findError) throw findError;
    if (!current) throw new HttpError(404, 'Niyet bulunamadı.');
    if (body.is_active && !current.is_active) await assertActiveLimit(userId);

    const { data, error } = await supabaseAdmin
      .from('intentions')
      .update(body)
      .eq('id', req.params.id)
      .eq('user_id', userId)
      .select(COLUMNS)
      .single();
    if (error) throw error;
    res.json({ success: true, data: data as Intention } satisfies ApiResponse<Intention>);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('intentions')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user!.id)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Niyet bulunamadı.');
    res.json({ success: true, message: 'Niyet silindi.' } satisfies ApiResponse);
  }),
);

export default router;
