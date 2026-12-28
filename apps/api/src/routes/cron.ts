/**
 * @module routes/cron
 * Zamanlanmış işleri dışarıdan tetikler (Vercel Cron; saatleri apps/web/vercel.json'da).
 * Sürekli çalışan sunucuda bu işleri index.ts içindeki node-cron yürütür.
 *
 * GET /:job — Authorization: Bearer <CRON_SECRET>. Anahtar tanımlı değilse uç kapalıdır.
 */

import { createHash, timingSafeEqual } from 'crypto';
import { Router } from 'express';
import { env } from '../config/env';
import { pickDailyInspiration } from '../services/cron/inspirationCron';
import { processIntentions } from '../services/cron/intentionCron';
import { processLanternReminders } from '../services/cron/lanternCron';
import { processLetters, processRamadanLetters } from '../services/cron/letterCron';
import { processReminders } from '../services/cron/reminderCron';
import {
  expireSubscriptions,
  processRenewalReminders,
} from '../services/cron/renewalCron';
import { asyncHandler, HttpError } from '../utils/http';

const JOBS: Record<string, () => Promise<void>> = {
  ilham: pickDailyInspiration,
  niyet: () => processIntentions(),
  hayal: processReminders,
  mektup: async () => {
    await processLetters();
    await processRamadanLetters();
  },
  plan: async () => {
    await expireSubscriptions();
    await processRenewalReminders();
  },
  kandil: () => processLanternReminders(),
};

const digest = (text: string) => createHash('sha256').update(text).digest();

const router = Router();

router.get(
  '/:job',
  asyncHandler(async (req, res) => {
    const job = Object.hasOwn(JOBS, req.params.job) && JOBS[req.params.job];
    const allowed =
      env.CRON_SECRET &&
      timingSafeEqual(
        digest(req.headers.authorization ?? ''),
        digest(`Bearer ${env.CRON_SECRET}`),
      );
    if (!job || !allowed) throw new HttpError(404, 'Bu API endpoint bulunamadı.');
    await job();
    res.json({ success: true });
  }),
);

export default router;
