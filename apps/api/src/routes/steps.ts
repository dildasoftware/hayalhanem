/**
 * @module routes/steps
 * Hayale giden adımlar. /api/dreams/:id/steps altında çalışır; kimlik doğrulaması
 * dreams router'ında yapılır.
 *
 * POST   /         — adım ekle (hayal başına en fazla MAX_STEPS)
 * PATCH  /:stepId  — tamamla, geri al ya da adını değiştir
 * DELETE /:stepId  — sil
 */

import { Router, type Request } from 'express';
import { MAX_STEPS, type ApiResponse, type DreamStep } from '@hayalhanem/shared';
import { supabaseAdmin } from '../middleware/auth';
import { asyncHandler, HttpError, parseBody } from '../utils/http';
import { CreateStepSchema, UpdateStepSchema } from '../utils/validators';

const router = Router({ mergeParams: true });
const COLUMNS = 'id, dream_id, title, done_at, created_at';

/** Hayal kullanıcının mı ve hâlâ açık mı? Hayalin id'sini döner. */
async function openDream(req: Request): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from('dreams')
    .select('id, status')
    .eq('id', req.params.id)
    .eq('user_id', req.user!.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Hayal bulunamadı.');
  if (data.status !== 'active')
    throw new HttpError(400, 'Bu hayalin adımları artık değiştirilemez.');
  return data.id;
}

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { title } = parseBody(CreateStepSchema, req);
    const dreamId = await openDream(req);

    const { count, error: countError } = await supabaseAdmin
      .from('dream_steps')
      .select('id', { count: 'exact', head: true })
      .eq('dream_id', dreamId);
    if (countError) throw countError;
    if ((count ?? 0) >= MAX_STEPS)
      throw new HttpError(400, `Bir hayalin en fazla ${MAX_STEPS} adımı olabilir.`);

    const { data, error } = await supabaseAdmin
      .from('dream_steps')
      .insert({ dream_id: dreamId, user_id: req.user!.id, title })
      .select(COLUMNS)
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data } satisfies ApiResponse<DreamStep>);
  }),
);

router.patch(
  '/:stepId',
  asyncHandler(async (req, res) => {
    const { title, done } = parseBody(UpdateStepSchema, req);
    const dreamId = await openDream(req);

    const { data, error } = await supabaseAdmin
      .from('dream_steps')
      .update({
        ...(title !== undefined ? { title } : {}),
        ...(done !== undefined
          ? { done_at: done ? new Date().toISOString() : null }
          : {}),
      })
      .eq('id', req.params.stepId)
      .eq('dream_id', dreamId)
      .select(COLUMNS)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(404, 'Adım bulunamadı.');
    res.json({ success: true, data } satisfies ApiResponse<DreamStep>);
  }),
);

router.delete(
  '/:stepId',
  asyncHandler(async (req, res) => {
    const dreamId = await openDream(req);
    const { data, error } = await supabaseAdmin
      .from('dream_steps')
      .delete()
      .eq('id', req.params.stepId)
      .eq('dream_id', dreamId)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Adım bulunamadı.');
    res.json({ success: true, message: 'Adım silindi.' } satisfies ApiResponse);
  }),
);

export default router;
