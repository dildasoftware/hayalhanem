/**
 * @module routes/journal
 * Manevi günlük.
 *
 * GET    /     — yazılar, yeniden eskiye, sayfalı
 * POST   /     — yazı ekle (isteğe bağlı bir niyete bağlı)
 * PUT    /:id  — içeriği düzelt
 * DELETE /:id  — sil
 */

import { Router } from 'express';
import type { ApiResponse, JournalEntry, PaginatedResponse } from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { calendarDate } from '../utils/date';
import { asyncHandler, HttpError, parseBody } from '../utils/http';
import {
  CreateJournalEntrySchema,
  PaginationSchema,
  UpdateJournalEntrySchema,
} from '../utils/validators';

const router = Router();
router.use(authMiddleware);

const SELECT = '*, intention:intentions(title)';
const UNIQUE_VIOLATION = '23505';

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit } = PaginationSchema.parse(req.query);
    const from = (page - 1) * limit;
    const { data, count, error } = await supabaseAdmin
      .from('journal_entries')
      .select(SELECT, { count: 'exact' })
      .eq('user_id', req.user!.id)
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, from + limit - 1);
    if (error) throw error;

    const total = count ?? 0;
    res.json({
      success: true,
      data: data as JournalEntry[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    } satisfies PaginatedResponse<JournalEntry>);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const body = parseBody(CreateJournalEntrySchema, req);
    const today = calendarDate(env.CRON_TIMEZONE);
    const entryDate = body.entry_date ?? today;
    if (entryDate > today) throw new HttpError(400, 'Gelecek bir güne yazı eklenemez.');

    if (body.intention_id) {
      const { data: intention, error } = await supabaseAdmin
        .from('intentions')
        .select('id')
        .eq('id', body.intention_id)
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      if (!intention) throw new HttpError(404, 'Niyet bulunamadı.');
    }

    const { data, error } = await supabaseAdmin
      .from('journal_entries')
      .insert({
        user_id: userId,
        intention_id: body.intention_id,
        entry_date: entryDate,
        content: body.content,
      })
      .select(SELECT)
      .single();
    if (error?.code === UNIQUE_VIOLATION) {
      throw new HttpError(
        409,
        'Bu niyet için o güne zaten yazdın. Mevcut yazını düzenleyebilirsin.',
      );
    }
    if (error) throw error;
    res
      .status(201)
      .json({
        success: true,
        data: data as JournalEntry,
      } satisfies ApiResponse<JournalEntry>);
  }),
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const body = parseBody(UpdateJournalEntrySchema, req);
    const { data, error } = await supabaseAdmin
      .from('journal_entries')
      .update(body)
      .eq('id', req.params.id)
      .eq('user_id', req.user!.id)
      .select(SELECT)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(404, 'Yazı bulunamadı.');
    res.json({
      success: true,
      data: data as JournalEntry,
    } satisfies ApiResponse<JournalEntry>);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('journal_entries')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user!.id)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Yazı bulunamadı.');
    res.json({ success: true, message: 'Yazı silindi.' } satisfies ApiResponse);
  }),
);

export default router;
