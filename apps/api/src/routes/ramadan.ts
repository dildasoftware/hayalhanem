/**
 * @module routes/ramadan
 * Ramazan defteri.
 *
 * GET    /              — kandiller ve bayram mektubunun durumu
 * PUT    /lantern/:date — o akşamın cümlesi (varsa değiştirir)
 * PUT    /letter        — bayram mektubunu yaz ya da baştan yaz
 * DELETE /letter        — bayram mektubunu sil
 * PUT    /prep/:step    — hazırlık adımını tamamla
 * DELETE /prep/:step    — geri al
 * PUT    /plan          — üç aylar planında günleri işaretle ya da boşalt
 *
 * Kandiller günlük yazısıdır (`journal_entries.lantern`); silme ve düzeltme günlükten de olur.
 */

import { Router } from 'express';
import {
  addDays,
  canPlan,
  canWriteLantern,
  isFast,
  isPrepStep,
  RAMADAN_LEAD_DAYS,
  ramadanOn,
  type ApiResponse,
  type DayPlan,
  type Ramadan,
  type RamadanBook,
} from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { calendarDate } from '../utils/date';
import { asyncHandler, HttpError, parseBody } from '../utils/http';
import {
  DayPlanSchema,
  LanternSchema,
  RamadanDateSchema,
  RamadanLetterSchema,
} from '../utils/validators';

const router = Router();
router.use(authMiddleware);

function current(): { today: string; ramadan: Ramadan } {
  const today = calendarDate(env.CRON_TIMEZONE);
  const ramadan = ramadanOn(today);
  if (!ramadan) throw new HttpError(404, 'Ramazan takvimi henüz girilmedi.');
  return { today, ramadan };
}

function beforeBayram(): Ramadan {
  const { ramadan } = current();
  if (ramadan.stage === 'after')
    throw new HttpError(400, 'Bayram geldi, mektup artık değiştirilemez.');
  return ramadan;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { ramadan } = current();
    const userId = req.user!.id;
    const [lanterns, letter, prep, plan] = await Promise.all([
      supabaseAdmin
        .from('journal_entries')
        .select('id, entry_date, content')
        .eq('user_id', userId)
        .eq('lantern', true)
        .gte('entry_date', ramadan.start)
        .lt('entry_date', ramadan.bayram)
        .order('entry_date'),
      supabaseAdmin
        .from('ramadan_letters')
        // Günü gelmeden mektup sorguya bile girmez
        .select(ramadan.stage === 'after' ? 'written_at, content' : 'written_at')
        .eq('user_id', userId)
        .eq('hijri_year', ramadan.hijriYear)
        .returns<{ written_at: string; content?: string }[]>(),
      supabaseAdmin
        .from('ramadan_steps')
        .select('step')
        .eq('user_id', userId)
        .eq('hijri_year', ramadan.hijriYear),
      supabaseAdmin
        .from('day_plans')
        .select('date:plan_date, kind')
        .eq('user_id', userId)
        .gte('plan_date', addDays(ramadan.start, -RAMADAN_LEAD_DAYS))
        .lt('plan_date', ramadan.start)
        .order('plan_date')
        .returns<DayPlan[]>(),
    ]);
    if (lanterns.error) throw lanterns.error;
    if (letter.error) throw letter.error;
    if (prep.error) throw prep.error;
    if (plan.error) throw plan.error;

    const mine = letter.data[0];
    res.json({
      success: true,
      data: {
        lanterns: lanterns.data,
        letter: mine
          ? { written_at: mine.written_at, content: mine.content ?? null }
          : null,
        prep: prep.data.map((p) => p.step),
        plan: plan.data,
      },
    } satisfies ApiResponse<RamadanBook>);
  }),
);

router.put(
  '/lantern/:date',
  asyncHandler(async (req, res) => {
    const { content } = parseBody(LanternSchema, req);
    const date = RamadanDateSchema.safeParse(req.params.date);
    const { today, ramadan } = current();
    if (!date.success || !canWriteLantern(ramadan, date.data, today))
      throw new HttpError(400, 'Yalnızca Ramazan’ın gelmiş günlerine yazabilirsin.');

    const { error } = await supabaseAdmin.from('journal_entries').upsert(
      {
        user_id: req.user!.id,
        entry_date: date.data,
        lantern: true,
        content,
      },
      { onConflict: 'user_id,entry_date,lantern' },
    );
    if (error) throw error;
    res.json({ success: true, message: 'Kandilin gölde.' } satisfies ApiResponse);
  }),
);

router.put(
  '/letter',
  asyncHandler(async (req, res) => {
    const { content } = parseBody(RamadanLetterSchema, req);
    const ramadan = beforeBayram();
    const { error } = await supabaseAdmin.from('ramadan_letters').upsert(
      {
        user_id: req.user!.id,
        hijri_year: ramadan.hijriYear,
        opens_on: ramadan.bayram,
        written_at: new Date().toISOString(),
        content,
      },
      { onConflict: 'user_id,hijri_year' },
    );
    if (error) throw error;
    res.json({ success: true, message: 'Mektubun mühürlendi.' } satisfies ApiResponse);
  }),
);

router.delete(
  '/letter',
  asyncHandler(async (req, res) => {
    const { error } = await supabaseAdmin
      .from('ramadan_letters')
      .delete()
      .eq('user_id', req.user!.id)
      .eq('hijri_year', beforeBayram().hijriYear);
    if (error) throw error;
    res.json({ success: true, message: 'Mektubun silindi.' } satisfies ApiResponse);
  }),
);

function prepStep(key: string): string {
  if (!isPrepStep(key)) throw new HttpError(404, 'Böyle bir hazırlık adımı yok.');
  return key;
}

router.put(
  '/prep/:step',
  asyncHandler(async (req, res) => {
    const { error } = await supabaseAdmin.from('ramadan_steps').upsert(
      {
        user_id: req.user!.id,
        hijri_year: current().ramadan.hijriYear,
        step: prepStep(req.params.step),
      },
      { onConflict: 'user_id,hijri_year,step', ignoreDuplicates: true },
    );
    if (error) throw error;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.delete(
  '/prep/:step',
  asyncHandler(async (req, res) => {
    const { error } = await supabaseAdmin
      .from('ramadan_steps')
      .delete()
      .eq('user_id', req.user!.id)
      .eq('hijri_year', current().ramadan.hijriYear)
      .eq('step', prepStep(req.params.step));
    if (error) throw error;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.put(
  '/plan',
  asyncHandler(async (req, res) => {
    const { kind, dates, on } = parseBody(DayPlanSchema, req);
    const { today, ramadan } = current();
    if (!dates.every((d) => canPlan(ramadan, d, today)))
      throw new HttpError(400, 'Bugünden Ramazan’a kadar olan günleri planlayabilirsin.');
    const userId = req.user!.id;

    // Bir gün hem nafile hem kaza olamaz
    const replaced = on ? (isFast(kind) ? ['nafile', 'kaza'] : []) : [kind];
    if (replaced.length) {
      const { error } = await supabaseAdmin
        .from('day_plans')
        .delete()
        .eq('user_id', userId)
        .in('plan_date', dates)
        .in('kind', replaced);
      if (error) throw error;
    }
    if (on) {
      const { error } = await supabaseAdmin.from('day_plans').upsert(
        dates.map((plan_date) => ({ user_id: userId, plan_date, kind })),
        { onConflict: 'user_id,plan_date,kind', ignoreDuplicates: true },
      );
      if (error) throw error;
    }
    res.json({ success: true } satisfies ApiResponse);
  }),
);

export default router;
