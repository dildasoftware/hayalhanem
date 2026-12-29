/**
 * @module routes/gifts
 * Sevdiğine mühürlü mektup.
 *
 * Girişsiz (bağlantıdaki kodla):
 * GET    /open/:code            — zarf; içerik yalnızca günü gelince döner
 * POST   /open/:code            — mühür kırıldı, gönderene haber ver
 * GET    /open/:code/takvim.ics — açılış gününü takvime ekler
 *
 * Gönderen:
 * GET    /     — yazdığı mektuplar
 * POST   /     — yeni mektup
 * DELETE /:id  — geri al; bağlantı artık açılmaz
 */

import { randomBytes } from 'node:crypto';
import { Router, type Request } from 'express';
import {
  addDays,
  isLetterOpen,
  MAX_GIFT_DAYS,
  MAX_WAITING_GIFTS,
  type ApiResponse,
  type GiftLetter,
  type GiftView,
} from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { createRateLimiter } from '../middleware/rateLimiter';
import { sendGiftOpenedEmail } from '../services/mail/mailService';
import { sendPush } from '../services/push';
import { giftCalendar } from '../utils/calendarFile';
import { calendarDate } from '../utils/date';
import { asyncHandler, HttpError, parseBody } from '../utils/http';
import { logger } from '../utils/logger';
import { CreateGiftSchema } from '../utils/validators';

const router = Router();
const MINE = 'id, code, to_name, from_name, content, opens_on, opened_at, created_at';
const CODE = /^[\w-]{22}$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const today = (): string => calendarDate(env.CRON_TIMEZONE);

// ─── Alıcı (girişsiz) ─────────────────────────────────────────────────────────

const openLimiter = createRateLimiter({ windowMs: 60_000, max: 60 });

interface Envelope {
  id: string;
  user_id: string;
  to_name: string;
  from_name: string;
  opens_on: string;
}

async function envelope(req: Request): Promise<Envelope> {
  const { code } = req.params;
  const { data, error } = CODE.test(code)
    ? await supabaseAdmin
        .from('gift_letters')
        .select('id, user_id, to_name, from_name, opens_on')
        .eq('code', code)
        .maybeSingle()
    : { data: null, error: null };
  if (error) throw error;
  if (!data)
    throw new HttpError(404, 'Bu mektup bulunamadı. Gönderen geri almış olabilir.');
  return data;
}

/** Giriş zorunlu değil; girilmişse mektubu yazan mı diye bakılır */
async function isSender(req: Request, senderId: string): Promise<boolean> {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return false;
  const { data } = await supabaseAdmin.auth.getUser(token);
  return data.user?.id === senderId;
}

router.get(
  '/open/:code',
  openLimiter,
  asyncHandler(async (req, res) => {
    const letter = await envelope(req);
    let content: string | null = null;
    // Günü gelmeden içerik sorguya bile girmez
    if (isLetterOpen(letter.opens_on, today())) {
      const { data, error } = await supabaseAdmin
        .from('gift_letters')
        .select('content')
        .eq('id', letter.id)
        .single();
      if (error) throw error;
      content = data.content;
    }
    res.set('Cache-Control', 'no-store').json({
      success: true,
      data: {
        to_name: letter.to_name,
        from_name: letter.from_name,
        opens_on: letter.opens_on,
        content,
        is_mine: await isSender(req, letter.user_id),
      },
    } satisfies ApiResponse<GiftView>);
  }),
);

router.post(
  '/open/:code',
  openLimiter,
  asyncHandler(async (req, res) => {
    const letter = await envelope(req);
    if (!isLetterOpen(letter.opens_on, today()))
      throw new HttpError(400, 'Bu mektubun günü henüz gelmedi.');

    if (!(await isSender(req, letter.user_id))) {
      // Yalnızca ilk açılış yazılır; aynı anda iki istek gelse de tek mail gider
      const { data, error } = await supabaseAdmin
        .from('gift_letters')
        .update({ opened_at: new Date().toISOString() })
        .eq('id', letter.id)
        .is('opened_at', null)
        .select('users(id, email, name, email_reminders)')
        .returns<
          {
            users: { id: string; email: string; name: string; email_reminders: boolean };
          }[]
        >();
      if (error) throw error;
      const sender = data[0]?.users;
      if (sender?.email_reminders)
        await sendGiftOpenedEmail(
          sender,
          letter.to_name,
          `gift-opened-${letter.id}`,
        ).catch((err) => logger.error('Failed to send gift opened email', err));
      if (sender)
        await sendPush(sender.id, {
          title: 'Mektubunun mührü kırıldı',
          body: `${letter.to_name} mektubunu açtı.`,
          path: '/mektup',
          tag: `acildi-${letter.id}`,
        });
    }
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.get(
  '/open/:code/takvim.ics',
  openLimiter,
  asyncHandler(async (req, res) => {
    const letter = await envelope(req);
    res
      .type('text/calendar; charset=utf-8')
      .set('Content-Disposition', 'inline; filename="mektup.ics"')
      .send(
        giftCalendar({
          id: letter.id,
          from: letter.from_name,
          opensOn: letter.opens_on,
          url: new URL(`/m/${req.params.code}`, env.APP_URL).href,
        }),
      );
  }),
);

// ─── Gönderen ─────────────────────────────────────────────────────────────────

router.use(authMiddleware);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('gift_letters')
      .select(MINE)
      .eq('user_id', req.user!.id)
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) throw error;
    res.json({ success: true, data } satisfies ApiResponse<GiftLetter[]>);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = parseBody(CreateGiftSchema, req);
    const day = today();
    if (input.opens_on < day) throw new HttpError(400, 'Geçmiş bir gün seçilemez.');
    if (input.opens_on > addDays(day, MAX_GIFT_DAYS))
      throw new HttpError(400, 'Mektup en fazla 10 yıl sonrasına bırakılabilir.');

    const { count, error: countError } = await supabaseAdmin
      .from('gift_letters')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', req.user!.id)
      .is('opened_at', null);
    if (countError) throw countError;
    if ((count ?? 0) >= MAX_WAITING_GIFTS)
      throw new HttpError(
        400,
        `Aynı anda en fazla ${MAX_WAITING_GIFTS} mektubun bekleyebilir.`,
      );

    const { data, error } = await supabaseAdmin
      .from('gift_letters')
      .insert({
        ...input,
        user_id: req.user!.id,
        code: randomBytes(16).toString('base64url'),
        // Bugün açılan mektup için gününü hatırlatmaya gerek yok
        notified_at: input.opens_on === day ? new Date().toISOString() : null,
      })
      .select(MINE)
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data } satisfies ApiResponse<GiftLetter>);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data, error } = UUID.test(req.params.id)
      ? await supabaseAdmin
          .from('gift_letters')
          .delete()
          .eq('id', req.params.id)
          .eq('user_id', req.user!.id)
          .select('id')
      : { data: [], error: null };
    if (error) throw error;
    if (!data?.length) throw new HttpError(404, 'Mektup bulunamadı.');
    res.json({ success: true, message: 'Mektup geri alındı.' } satisfies ApiResponse);
  }),
);

export default router;
