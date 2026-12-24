/**
 * @module routes/inspirations
 * Inspiration routes — daily inspiration rotation, random, and admin CRUD.
 *
 * GET  /        — today's daily inspiration
 * GET  /random  — a random inspiration
 * POST /        — admin: create a new inspiration
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { adminGuard } from '../middleware/adminGuard';
import { CreateInspirationSchema } from '../utils/validators';
import { logger } from '../utils/logger';
import type { ApiResponse, Inspiration, DailyInspiration } from '@hayalhanem/shared';

const router = Router();

// ─── GET / — Today's inspiration ─────────────────────────────────

/**
 * GET /inspirations
 * Returns today's daily inspiration.
 * If none has been scheduled for today (e.g. the cron hasn't run yet),
 * it picks one on the fly using the rotation algorithm.
 * Does NOT require authentication — inspirations are public.
 */
router.get(
  '/',
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      // Check if today's inspiration already exists
      const { data: dailyRecord } = await supabaseAdmin
        .from('daily_inspirations')
        .select('*, inspiration:inspirations(*)')
        .eq('date', today)
        .single();

      if (dailyRecord && dailyRecord.inspiration) {
        res.status(200).json({
          success: true,
          data: dailyRecord as DailyInspiration,
        } satisfies ApiResponse<DailyInspiration>);
        return;
      }

      // No daily inspiration for today — pick one with the lowest used_count
      const { data: inspiration, error } = await supabaseAdmin
        .from('inspirations')
        .select('*')
        .eq('is_active', true)
        .order('used_count', { ascending: true })
        .order('created_at', { ascending: true })
        .limit(1)
        .single();

      if (error || !inspiration) {
        res.status(404).json({
          success: false,
          error: 'Henüz ilham sözü bulunmamaktadır.',
        } satisfies ApiResponse);
        return;
      }

      // Insert into daily_inspirations
      const dailyId = uuidv4();
      const { data: newDaily, error: insertError } = await supabaseAdmin
        .from('daily_inspirations')
        .insert({
          id: dailyId,
          date: today,
          inspiration_id: inspiration.id,
        })
        .select('*, inspiration:inspirations(*)')
        .single();

      if (insertError) {
        logger.error('Failed to create daily inspiration', insertError);
        // Return the inspiration directly even if daily record fails
        res.status(200).json({
          success: true,
          data: {
            id: dailyId,
            date: today,
            inspiration_id: inspiration.id,
            inspiration: inspiration as Inspiration,
            created_at: new Date().toISOString(),
          } as DailyInspiration,
        } satisfies ApiResponse<DailyInspiration>);
        return;
      }

      // Increment used_count
      await supabaseAdmin
        .from('inspirations')
        .update({ used_count: (inspiration.used_count ?? 0) + 1 })
        .eq('id', inspiration.id);

      res.status(200).json({
        success: true,
        data: newDaily as DailyInspiration,
      } satisfies ApiResponse<DailyInspiration>);
    } catch (err) {
      logger.error('Get daily inspiration error', err);
      res.status(500).json({
        success: false,
        error: 'Günün ilhamı alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /random — Random Inspiration ────────────────────────────

/**
 * GET /inspirations/random
 * Returns a random active inspiration.
 * Public endpoint — no auth required.
 */
router.get(
  '/random',
  async (_req: Request, res: Response): Promise<void> => {
    try {
      // Get total count of active inspirations
      const { count, error: countError } = await supabaseAdmin
        .from('inspirations')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);

      if (countError || !count || count === 0) {
        res.status(404).json({
          success: false,
          error: 'Henüz ilham sözü bulunmamaktadır.',
        } satisfies ApiResponse);
        return;
      }

      // Pick a random offset
      const randomOffset = Math.floor(Math.random() * count);

      const { data: inspiration, error } = await supabaseAdmin
        .from('inspirations')
        .select('*')
        .eq('is_active', true)
        .range(randomOffset, randomOffset)
        .single();

      if (error || !inspiration) {
        res.status(404).json({
          success: false,
          error: 'İlham sözü bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: inspiration as Inspiration,
      } satisfies ApiResponse<Inspiration>);
    } catch (err) {
      logger.error('Get random inspiration error', err);
      res.status(500).json({
        success: false,
        error: 'Rastgele ilham alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── POST / — Create Inspiration (Admin) ─────────────────────────

/**
 * POST /inspirations
 * Admin-only: creates a new inspiration record.
 */
router.post(
  '/',
  authMiddleware,
  adminGuard,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = CreateInspirationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const body = parsed.data;

      const { data: inspiration, error } = await supabaseAdmin
        .from('inspirations')
        .insert({
          id: uuidv4(),
          text: body.text,
          arabic_text: body.arabic_text,
          source: body.source,
          source_type: body.source_type,
          category: body.category,
          used_count: 0,
          is_active: true,
        })
        .select('*')
        .single();

      if (error) {
        logger.error('Failed to create inspiration', error);
        res.status(500).json({
          success: false,
          error: 'İlham sözü oluşturulurken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      logger.info('Inspiration created', {
        id: inspiration.id,
        category: body.category,
        adminId: req.user!.id,
      });

      res.status(201).json({
        success: true,
        data: inspiration as Inspiration,
        message: 'İlham sözü başarıyla oluşturuldu.',
      } satisfies ApiResponse<Inspiration>);
    } catch (err) {
      logger.error('Create inspiration error', err);
      res.status(500).json({
        success: false,
        error: 'İlham sözü oluşturulurken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

export default router;
