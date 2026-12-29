/**
 * @module routes/auth
 * Kimlik doğrulama route'ları — Supabase Auth üzerinden.
 *
 * SRP: Her handler tek bir işlem yapar.
 * OCP: Yeni auth yöntemi (OAuth, magic link) eklemek mevcut kodları değiştirmez.
 *
 * Endpoint'ler:
 * POST /register  — yeni hesap oluştur
 * POST /login     — giriş yap, session token'ları al
 * POST /link      — doğrulama ya da şifre yenileme bağlantısı gönder
 * POST /logout    — mevcut oturumu sonlandır
 * GET  /me        — giriş yapmış kullanıcının profilini al
 * PUT  /profile   — kullanıcı profilini güncelle
 * GET  /export    — kullanıcının tüm verisini indir (KVKK)
 * DELETE /account — hesabı ve tüm veriyi kalıcı sil (KVKK)
 */

import { Router, Request, Response } from 'express';
import { supabaseAdmin, createAuthClient, authMiddleware } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
import { AccountLinkSchema, RegisterSchema, LoginSchema, UpdateProfileSchema, DeleteAccountSchema } from '../utils/validators';
import { requestAccountLink, sendAccountLink } from '../services/accountLinks';
import { mailReady } from '../services/mail/mailService';
import { logger } from '../utils/logger';
import { asyncHandler, fetchAll, HttpError, parseBody } from '../utils/http';
import type { ApiResponse, User } from '@hayalhanem/shared';

const router = Router();

// ─── POST /register ───────────────────────────────────────────────────────────

/**
 * POST /auth/register
 * Supabase Auth'ta kullanıcı oluşturur ve public.users tablosuna kayıt ekler.
 * Kayıt başarısız olursa auth kullanıcısı rollback edilir (atomik işlem).
 */
router.post(
  '/register',
  authRateLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = RegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { email, password, name, next } = parsed.data;

      // 1. Supabase Auth'ta kullanıcı oluştur
      const { data: authData, error: authError } =
        await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          // E-posta kurulmadıysa doğrulama istenemez, hesap hemen açılır
          email_confirm: !mailReady,
          user_metadata: { name },
        });

      if (authError || !authData.user) {
        logger.warn('Registration failed', { error: authError?.message });

        // Supabase duplicate email için 422 döner
        const status = authError?.message?.toLowerCase().includes('already') ? 409 : 400;
        res.status(status).json({
          success: false,
          error:
            status === 409
              ? 'Bu e-postayla bir hesap var. Giriş yapmayı dene.'
              : 'Kayıt oluşturulamadı.',
        } satisfies ApiResponse);
        return;
      }

      // 2. public.users tablosuna kayıt ekle
      const { error: insertError } = await supabaseAdmin
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name,
          plan: 'free',
          dream_count: 0,
          timezone: 'Europe/Istanbul',
        });

      if (insertError) {
        logger.error('Failed to create user record', insertError);
        // Atomik rollback: auth kullanıcısını sil
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
        res.status(500).json({
          success: false,
          error: 'Kullanıcı kaydı oluşturulamadı.',
        } satisfies ApiResponse);
        return;
      }

      logger.info('User registered', { userId: authData.user.id });

      if (mailReady) {
        // Mail gidemezse hesap durur; giriş ekranından yeni bağlantı istenebilir
        await sendAccountLink({ email, name }, 'confirm', next).catch((err) =>
          logger.error('Failed to send confirmation email', err),
        );
      }

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: authData.user.id,
            email,
            name,
          },
          needsConfirmation: mailReady,
        },
        message: 'Hesabın oluşturuldu.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Register route error', err);
      res.status(500).json({
        success: false,
        error: 'Kayıt sırasında beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── POST /link ───────────────────────────────────────────────────────────────

router.post(
  '/link',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const { email, purpose, next } = parseBody(AccountLinkSchema, req);
    if (!mailReady)
      throw new HttpError(503, 'E-posta gönderimi henüz kurulmadı. Bize ulaşırsan yardım edelim.');
    await requestAccountLink(email, purpose, next);
    // Hesap olsa da olmasa da aynı yanıt
    res.json({
      success: true,
      message: 'Bu adrese kayıtlı bir hesap varsa bağlantı yola çıktı.',
    } satisfies ApiResponse);
  }),
);

// ─── POST /login ──────────────────────────────────────────────────────────────

/**
 * POST /auth/login
 * Email + şifre ile giriş yapar, Supabase session token'larını döner.
 *
 * Güvenlik: Hata mesajları kasıtlı olarak belirsizdir (kullanıcı numaralandırma önlenir).
 */
router.post(
  '/login',
  authRateLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { email, password } = parsed.data;

      const { data, error } =
        await createAuthClient().auth.signInWithPassword({ email, password });

      if (error || !data.session) {
        logger.warn('Login failed', { error: error?.message });
        // Kasıtlı belirsiz mesaj — hangi alanın yanlış olduğunu söyleme
        res.status(401).json({
          success: false,
          error: 'E-posta veya şifre hatalı.',
        } satisfies ApiResponse);
        return;
      }

      // Kullanıcının tam profilini çek
      const { data: userRecord } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      logger.info('User logged in', { userId: data.user.id });

      res.status(200).json({
        success: true,
        data: {
          session: {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_at: data.session.expires_at,
          },
          user: userRecord ?? {
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.name ?? '',
          },
        },
        message: 'Giriş başarılı.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Login route error', err);
      res.status(500).json({
        success: false,
        error: 'Giriş sırasında beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── POST /logout ─────────────────────────────────────────────────────────────

/**
 * POST /auth/logout
 * Kullanıcının mevcut oturumunu sonlandırır.
 */
router.post(
  '/logout',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (req.user && req.accessToken) {
        // admin.signOut kullanıcı id'si değil JWT bekler; 'local' = yalnızca bu oturum
        const { error } = await supabaseAdmin.auth.admin.signOut(req.accessToken, 'local');
        if (error) throw error;
        logger.info('User logged out', { userId: req.user.id });
      }

      res.status(200).json({
        success: true,
        message: 'Çıkış başarılı.',
      } satisfies ApiResponse);
    } catch (err) {
      logger.error('Logout route error', err);
      res.status(500).json({
        success: false,
        error: 'Çıkış sırasında beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /me ──────────────────────────────────────────────────────────────────

/**
 * GET /auth/me
 * Giriş yapmış kullanıcının tam profilini döner.
 */
router.get(
  '/me',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Kimlik doğrulaması yapılmamış.',
        } satisfies ApiResponse);
        return;
      }

      const { data: userRecord, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', req.user.id)
        .single();

      if (error || !userRecord) {
        logger.warn('User profile not found', { userId: req.user.id });
        res.status(404).json({
          success: false,
          error: 'Kullanıcı profili bulunamadı.',
        } satisfies ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: userRecord as User,
      } satisfies ApiResponse<User>);
    } catch (err) {
      logger.error('Get me route error', err);
      res.status(500).json({
        success: false,
        error: 'Profil bilgileri alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── PUT /profile ─────────────────────────────────────────────────────────────

/**
 * PUT /auth/profile
 * Kullanıcının profil bilgilerini günceller.
 * Güvenlik: Sadece kendi profilini güncelleyebilir (authMiddleware garantiler).
 */
router.put(
  '/profile',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Kimlik doğrulaması yapılmamış.',
        } satisfies ApiResponse);
        return;
      }

      const parsed = UpdateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const updates = parsed.data;

      // En az bir alan güncellenmeli
      if (Object.keys(updates).length === 0) {
        res.status(400).json({
          success: false,
          error: 'Güncellenecek en az bir alan gereklidir.',
        } satisfies ApiResponse);
        return;
      }

      const { data: updatedUser, error } = await supabaseAdmin
        .from('users')
        .update(updates)
        .eq('id', req.user.id)
        .select('*')
        .single();

      if (error) {
        logger.error('Failed to update user profile', error);
        res.status(500).json({
          success: false,
          error: 'Profil güncellenirken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      logger.info('User profile updated', { userId: req.user.id });

      res.status(200).json({
        success: true,
        data: updatedUser as User,
        message: 'Profil başarıyla güncellendi.',
      } satisfies ApiResponse<User>);
    } catch (err) {
      logger.error('Update profile route error', err);
      res.status(500).json({
        success: false,
        error: 'Profil güncellenirken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /export ──────────────────────────────────────────────────────────────

/** Kullanıcının kendi verisinin tamamını JSON olarak döner. */
router.get(
  '/export',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const owned = (table: string) =>
      fetchAll((from, to) =>
        supabaseAdmin.from(table).select('*').eq('user_id', userId).order('id').range(from, to),
      );

    const [
      profile,
      dreams,
      steps,
      reminders,
      intentions,
      journal,
      subscriptions,
      membership,
      pages,
      amens,
      ramadanLetters,
      giftLetters,
      ramadanSteps,
      dayPlans,
    ] = await Promise.all([
      fetchAll((from, to) =>
        supabaseAdmin.from('users').select('*').eq('id', userId).range(from, to),
      ),
      owned('dreams'),
      owned('dream_steps'),
      owned('reminders'),
      owned('intentions'),
      owned('journal_entries'),
      owned('subscriptions'),
      fetchAll((from, to) =>
        supabaseAdmin
          .from('household_members')
          .select('joined_at, households(name)')
          .eq('user_id', userId)
          .range(from, to),
      ),
      owned('letter_pages'),
      owned('amens'),
      owned('ramadan_letters'),
      owned('gift_letters'),
      fetchAll((from, to) =>
        supabaseAdmin
          .from('ramadan_steps')
          .select('hijri_year, step, done_at')
          .eq('user_id', userId)
          .order('done_at')
          .order('step')
          .range(from, to),
      ),
      fetchAll((from, to) =>
        supabaseAdmin
          .from('day_plans')
          .select('plan_date, kind')
          .eq('user_id', userId)
          .order('plan_date')
          .order('kind')
          .range(from, to),
      ),
    ]);

    res.json({
      success: true,
      data: {
        exported_at: new Date().toISOString(),
        profile: profile[0] ?? null,
        dreams,
        dream_steps: steps,
        reminders,
        intentions,
        journal_entries: journal,
        subscriptions,
        household: membership[0] ?? null,
        letter_pages: pages,
        amens,
        ramadan_letters: ramadanLetters,
        gift_letters: giftLetters,
        ramadan_steps: ramadanSteps,
        day_plans: dayPlans,
      },
    } satisfies ApiResponse);
  }),
);

// ─── DELETE /account ──────────────────────────────────────────────────────────

/** Şifre doğrulanır, sonra auth kaydı silinir; profil ve veriler cascade ile gider. */
router.delete(
  '/account',
  authRateLimiter,
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { password } = parseBody(DeleteAccountSchema, req);
    const { error: passwordError } = await createAuthClient().auth.signInWithPassword({
      email: req.user!.email!,
      password,
    });
    if (passwordError) throw new HttpError(403, 'Şifre hatalı.');

    const { error } = await supabaseAdmin.auth.admin.deleteUser(req.user!.id);
    if (error) throw error;

    logger.info('Account deleted', { userId: req.user!.id });
    res.json({ success: true, message: 'Hesabın ve tüm verilerin silindi.' } satisfies ApiResponse);
  }),
);

export default router;
