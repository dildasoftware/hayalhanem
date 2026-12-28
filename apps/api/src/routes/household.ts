/**
 * @module routes/household
 * Hane halkı: davet, paylaşılan hayaller, âmin ve birlikte yazılan mektuplar.
 *
 * Mahremiyet: hayalin yalnızca adı ve ağacının boyu haneye gider. Mektup sayfaları açılış
 * gününe kadar yazanından başkasına dönmez; bu kural tarayıcıda değil burada uygulanır.
 *
 * GET    /invite/:code        — davet önizlemesi (girişsiz)
 * GET    /                    — hanem (yoksa data: null)
 * POST   /                    — hane kur
 * PATCH  /                    — adını değiştir (hane sahibi)
 * POST   /invite              — yeni davet bağlantısı, eskisi geçersiz olur (hane sahibi)
 * DELETE /invite              — bağlantıyı kapat (hane sahibi)
 * POST   /join                — davet koduyla katıl
 * DELETE /members/:userId     — ayrıl ya da (hane sahibi) birini çıkar
 * PUT    /dreams/:id/share    — kendi hayalini paylaş / paylaşımı kaldır
 * POST   /dreams/:id/amen     — paylaşılan hayale âmin de
 * POST   /letters             — ortak mektup başlat
 * GET    /letters/:id         — mektup ve okunabilen sayfaları
 * DELETE /letters/:id         — başkası yazmadıysa mektubu kaldır
 * PUT    /letters/:id/page    — kendi sayfanı yaz ya da değiştir (açılana kadar)
 * DELETE /letters/:id/page    — kendi sayfanı sil
 */

import { randomBytes } from 'node:crypto';
import { Router, type Request } from 'express';
import {
  addDays,
  canSeeLetter,
  INVITE_DAYS,
  isLetterOpen,
  MAX_HOUSEHOLD,
  MAX_OPEN_LETTERS,
  readablePages,
  type ApiResponse,
  type Household,
  type HouseholdLetter,
  type HouseholdLetterDetail,
  type InvitePreview,
} from '@hayalhanem/shared';
import { env } from '../config/env';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { createRateLimiter } from '../middleware/rateLimiter';
import { calendarDate } from '../utils/date';
import { asyncHandler, HttpError, parseBody } from '../utils/http';
import {
  CreateLetterSchema,
  HouseholdNameSchema,
  JoinHouseholdSchema,
  LetterPageSchema,
  ShareDreamSchema,
} from '../utils/validators';

const router = Router();
const FORMER = 'Eski bir üye';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const today = (): string => calendarDate(env.CRON_TIMEZONE);

/** Veritabanı fonksiyonlarının hata kodları → kullanıcı mesajı */
const DB_ERRORS: Record<string, [number, string]> = {
  already_member: [409, 'Zaten bir hanedesin. Önce ondan ayrılman gerekir.'],
  invite_invalid: [404, 'Bu davet bağlantısı geçersiz ya da süresi dolmuş.'],
  household_full: [
    409,
    `Bu hane dolu. Bir hanede en fazla ${MAX_HOUSEHOLD} kişi olabilir.`,
  ],
};

async function call(fn: string, args: Record<string, unknown>): Promise<void> {
  const { error } = await supabaseAdmin.rpc(fn, args);
  if (!error) return;
  const known = DB_ERRORS[error.message];
  if (known) throw new HttpError(...known);
  throw error;
}

/** Bozuk kimlik veritabanına gitmeden "bulunamadı" olur */
function idOf(value: string, label: string): string {
  if (!UUID.test(value)) throw new HttpError(404, `${label} bulunamadı.`);
  return value;
}

// ─── Davet önizlemesi (girişsiz) ──────────────────────────────────────────────

router.get(
  '/invite/:code',
  createRateLimiter({ windowMs: 60_000, max: 30 }),
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('households')
      .select('id, name, owner_id, invite_expires_at')
      .eq('invite_code', req.params.code)
      .gt('invite_expires_at', new Date().toISOString())
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(...DB_ERRORS.invite_invalid);

    const { data: members, error: membersError } = await supabaseAdmin
      .from('household_members')
      .select('user_id, users(name)')
      .eq('household_id', data.id);
    if (membersError) throw membersError;
    const owner = members.find((m) => m.user_id === data.owner_id);
    res.json({
      success: true,
      data: {
        name: data.name,
        owner_name: nameOf(owner),
        member_count: members.length,
      },
    } satisfies ApiResponse<InvitePreview>);
  }),
);

router.use(authMiddleware);

// ─── Yardımcılar ──────────────────────────────────────────────────────────────

/** Supabase ilişkili satırı nesne ya da tek elemanlı dizi olarak tipler */
function nameOf(row: { users?: unknown } | undefined): string {
  const user = [row?.users].flat()[0] as { name?: string } | undefined;
  return user?.name ?? FORMER;
}

interface Membership {
  householdId: string;
  /** Katıldığı İstanbul takvim günü */
  joinedOn: string;
}

async function findMembership(req: Request): Promise<Membership | null> {
  const { data, error } = await supabaseAdmin
    .from('household_members')
    .select('household_id, joined_at')
    .eq('user_id', req.user!.id)
    .maybeSingle();
  if (error) throw error;
  return (
    data && {
      householdId: data.household_id,
      joinedOn: calendarDate(env.CRON_TIMEZONE, new Date(data.joined_at)),
    }
  );
}

async function membership(req: Request): Promise<Membership> {
  const found = await findMembership(req);
  if (!found) throw new HttpError(404, 'Henüz bir hanede değilsin.');
  return found;
}

/** Yalnızca hane sahibinin yapabileceği değişiklik */
async function updateAsOwner(
  req: Request,
  patch: Record<string, unknown>,
): Promise<void> {
  const { householdId } = await membership(req);
  const { data, error } = await supabaseAdmin
    .from('households')
    .update(patch)
    .eq('id', householdId)
    .eq('owner_id', req.user!.id)
    .select('id');
  if (error) throw error;
  if (data.length === 0)
    throw new HttpError(403, 'Bunu yalnızca haneyi kuran yapabilir.');
}

const LETTER = `id, title, opens_on, created_by,
  pages:letter_pages(user_id, content, created_at, users(name))`;

interface LetterRow {
  id: string;
  title: string;
  opens_on: string;
  created_by: string | null;
  pages: { user_id: string; content: string; created_at: string; users: unknown }[];
}

function toLetter(row: LetterRow, me: string): HouseholdLetter {
  return {
    id: row.id,
    title: row.title,
    opens_on: row.opens_on,
    is_open: isLetterOpen(row.opens_on, today()),
    writers: row.pages.map(nameOf),
    i_wrote: row.pages.some((p) => p.user_id === me),
    can_delete: row.created_by === me && row.pages.every((p) => p.user_id === me),
  };
}

/** Mektup bu hanenin mi ve kişi onu görebilir mi? */
async function findLetter(req: Request): Promise<LetterRow> {
  const id = idOf(req.params.id, 'Mektup');
  const { householdId, joinedOn } = await membership(req);
  const { data, error } = await supabaseAdmin
    .from('household_letters')
    .select(LETTER)
    .eq('id', id)
    .eq('household_id', householdId)
    .order('created_at', { referencedTable: 'letter_pages' })
    .maybeSingle();
  if (error) throw error;
  if (!data || !canSeeLetter(data.opens_on, joinedOn))
    throw new HttpError(404, 'Mektup bulunamadı.');
  return data as LetterRow;
}

// ─── Hane ─────────────────────────────────────────────────────────────────────

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const me = req.user!.id;
    const mine = await findMembership(req);
    if (!mine) {
      res.json({ success: true, data: null } satisfies ApiResponse<null>);
      return;
    }
    const { householdId, joinedOn } = mine;

    const [house, members, dreams, letters] = await Promise.all([
      supabaseAdmin
        .from('households')
        .select('id, name, owner_id, invite_code, invite_expires_at')
        .eq('id', householdId)
        .single(),
      supabaseAdmin
        .from('household_members')
        .select('user_id, joined_at, users(name)')
        .eq('household_id', householdId)
        .order('joined_at'),
      // İçerik ve adım adları hiç sorgulanmaz
      supabaseAdmin
        .from('dreams')
        .select(
          'id, user_id, title, status, created_at, steps:dream_steps(done_at), amens(user_id, users(name))',
        )
        .eq('household_id', householdId)
        .neq('status', 'abandoned')
        .order('created_at', { ascending: false })
        .order('created_at', { referencedTable: 'amens' }),
      supabaseAdmin
        .from('household_letters')
        .select(LETTER)
        .eq('household_id', householdId)
        .order('opens_on')
        .order('created_at', { referencedTable: 'letter_pages' }),
    ]);
    for (const r of [house, members, dreams, letters]) if (r.error) throw r.error;

    const h = house.data!;
    const isOwner = h.owner_id === me;
    const live = h.invite_code && new Date(h.invite_expires_at) > new Date();
    res.json({
      success: true,
      data: {
        id: h.id,
        name: h.name,
        is_owner: isOwner,
        invite:
          isOwner && live
            ? { code: h.invite_code, expires_at: h.invite_expires_at }
            : null,
        members: members.data!.map((m) => ({
          id: m.user_id,
          name: nameOf(m),
          joined_at: m.joined_at,
          is_owner: m.user_id === h.owner_id,
          is_me: m.user_id === me,
        })),
        dreams: dreams.data!.map((d) => ({
          id: d.id,
          title: d.title,
          owner_name: nameOf(members.data!.find((m) => m.user_id === d.user_id)),
          is_mine: d.user_id === me,
          steps_done: d.steps.filter((s) => s.done_at).length,
          fulfilled: d.status === 'fulfilled',
          created_at: d.created_at,
          amens: d.amens.map(nameOf),
          my_amen: d.amens.some((a) => a.user_id === me),
        })),
        letters: (letters.data as LetterRow[])
          .filter((l) => canSeeLetter(l.opens_on, joinedOn))
          .map((l) => toLetter(l, me)),
      },
    } satisfies ApiResponse<Household>);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name } = parseBody(HouseholdNameSchema, req);
    await call('create_household', { p_user: req.user!.id, p_name: name });
    res
      .status(201)
      .json({ success: true, message: 'Hanen kuruldu.' } satisfies ApiResponse);
  }),
);

router.patch(
  '/',
  asyncHandler(async (req, res) => {
    await updateAsOwner(req, parseBody(HouseholdNameSchema, req));
    res.json({ success: true } satisfies ApiResponse);
  }),
);

// ─── Davet ve üyelik ──────────────────────────────────────────────────────────

router.post(
  '/invite',
  asyncHandler(async (req, res) => {
    const code = randomBytes(18).toString('base64url');
    const expires_at = new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString();
    await updateAsOwner(req, { invite_code: code, invite_expires_at: expires_at });
    res
      .status(201)
      .json({ success: true, data: { code, expires_at } } satisfies ApiResponse);
  }),
);

const CLOSED = { invite_code: null, invite_expires_at: null };

router.delete(
  '/invite',
  asyncHandler(async (req, res) => {
    await updateAsOwner(req, CLOSED);
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.post(
  '/join',
  asyncHandler(async (req, res) => {
    const { code } = parseBody(JoinHouseholdSchema, req);
    await call('join_household', {
      p_user: req.user!.id,
      p_code: code,
      p_max: MAX_HOUSEHOLD,
    });
    res.json({ success: true, message: 'Haneye katıldın.' } satisfies ApiResponse);
  }),
);

router.delete(
  '/members/:userId',
  asyncHandler(async (req, res) => {
    const userId = idOf(req.params.userId, 'Üye');
    const { householdId } = await membership(req);
    // Çıkarılan kişi elindeki bağlantıyla geri dönemesin
    if (userId !== req.user!.id) await updateAsOwner(req, CLOSED);
    // Paylaşımların geri alınması ve hanenin devri veritabanı trigger'ında
    const { data, error } = await supabaseAdmin
      .from('household_members')
      .delete()
      .eq('user_id', userId)
      .eq('household_id', householdId)
      .select('user_id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Üye bulunamadı.');
    res.json({ success: true } satisfies ApiResponse);
  }),
);

// ─── Paylaşılan hayaller ──────────────────────────────────────────────────────

router.put(
  '/dreams/:id/share',
  asyncHandler(async (req, res) => {
    const { shared } = parseBody(ShareDreamSchema, req);
    const id = idOf(req.params.id, 'Hayal');
    const household_id = shared ? (await membership(req)).householdId : null;
    const { data, error } = await supabaseAdmin
      .from('dreams')
      .update({ household_id })
      .eq('id', id)
      .eq('user_id', req.user!.id)
      .neq('status', 'abandoned')
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Hayal bulunamadı.');
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.post(
  '/dreams/:id/amen',
  asyncHandler(async (req, res) => {
    const id = idOf(req.params.id, 'Hayal');
    const { householdId } = await membership(req);
    const { data: dream, error } = await supabaseAdmin
      .from('dreams')
      .select('id, user_id')
      .eq('id', id)
      .eq('household_id', householdId)
      .neq('status', 'abandoned')
      .maybeSingle();
    if (error) throw error;
    if (!dream) throw new HttpError(404, 'Hayal bulunamadı.');
    if (dream.user_id === req.user!.id)
      throw new HttpError(400, 'Bu senin hayalin. Âmini hane halkın diyecek.');
    const { error: amenError } = await supabaseAdmin
      .from('amens')
      .upsert(
        { dream_id: id, user_id: req.user!.id },
        { onConflict: 'dream_id,user_id', ignoreDuplicates: true },
      );
    if (amenError) throw amenError;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

// ─── Birlikte yazılan mektup ──────────────────────────────────────────────────

router.post(
  '/letters',
  asyncHandler(async (req, res) => {
    const { title, opens_on } = parseBody(CreateLetterSchema, req);
    const day = today();
    if (opens_on <= day) throw new HttpError(400, 'Mektup en erken yarın açılabilir.');
    if (opens_on > addDays(day, 3660))
      throw new HttpError(400, 'Mektup en fazla 10 yıl sonrasına bırakılabilir.');

    const { householdId } = await membership(req);
    const { count, error: countError } = await supabaseAdmin
      .from('household_letters')
      .select('id', { count: 'exact', head: true })
      .eq('household_id', householdId)
      .gt('opens_on', day);
    if (countError) throw countError;
    if ((count ?? 0) >= MAX_OPEN_LETTERS)
      throw new HttpError(
        400,
        `Aynı anda en fazla ${MAX_OPEN_LETTERS} mektup bekleyebilir.`,
      );

    const { data, error } = await supabaseAdmin
      .from('household_letters')
      .insert({ household_id: householdId, created_by: req.user!.id, title, opens_on })
      .select('id')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data } satisfies ApiResponse<{ id: string }>);
  }),
);

router.get(
  '/letters/:id',
  asyncHandler(async (req, res) => {
    const me = req.user!.id;
    const row = await findLetter(req);
    const letter = toLetter(row, me);
    res.json({
      success: true,
      data: {
        ...letter,
        pages: readablePages(row.pages, me, letter.is_open).map((p) => ({
          name: nameOf(p),
          content: p.content,
          is_mine: p.user_id === me,
        })),
      },
    } satisfies ApiResponse<HouseholdLetterDetail>);
  }),
);

router.delete(
  '/letters/:id',
  asyncHandler(async (req, res) => {
    const row = await findLetter(req);
    if (!toLetter(row, req.user!.id).can_delete)
      throw new HttpError(
        403,
        'Mektubu yalnızca başlatan kişi, başkası sayfa yazmadan kaldırabilir.',
      );
    const { error } = await supabaseAdmin
      .from('household_letters')
      .delete()
      .eq('id', row.id);
    if (error) throw error;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.put(
  '/letters/:id/page',
  asyncHandler(async (req, res) => {
    const { content } = parseBody(LetterPageSchema, req);
    const row = await findLetter(req);
    if (isLetterOpen(row.opens_on, today()))
      throw new HttpError(400, 'Bu mektup açıldı, artık sayfa eklenemez.');
    const { error } = await supabaseAdmin
      .from('letter_pages')
      .upsert(
        { letter_id: row.id, user_id: req.user!.id, content },
        { onConflict: 'letter_id,user_id' },
      );
    if (error) throw error;
    res.json({ success: true } satisfies ApiResponse);
  }),
);

router.delete(
  '/letters/:id/page',
  asyncHandler(async (req, res) => {
    const row = await findLetter(req);
    const { data, error } = await supabaseAdmin
      .from('letter_pages')
      .delete()
      .eq('letter_id', row.id)
      .eq('user_id', req.user!.id)
      .select('id');
    if (error) throw error;
    if (data.length === 0) throw new HttpError(404, 'Bu mektupta sayfan yok.');
    res.json({ success: true } satisfies ApiResponse);
  }),
);

export default router;
