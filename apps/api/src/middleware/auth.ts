/**
 * @module middleware/auth
 * Supabase JWT verification middleware.
 *
 * SRP: Bu modül yalnızca kimlik doğrulama sorumluluğunu üstlenir.
 * Supabase admin istemcisi buradan export edilerek tüm route'lar
 * tek bir instance kullanır (Singleton).
 */

import { Request, Response, NextFunction } from 'express';
import { createClient, SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { env } from '../config/env';
import { logger } from '../utils/logger';

// ─── Express Request Augmentation ────────────────────────────────────────────

declare global {
  namespace Express {
    interface Request {
      /** Kimliği doğrulanmış Supabase kullanıcısı */
      user?: SupabaseUser;
      /** Doğrulanmış ham JWT */
      accessToken?: string;
      /** Kullanıcı JWT'sine kilitli Supabase istemcisi (RLS için) */
      supabase?: SupabaseClient;
    }
  }
}

// ─── Supabase Admin Client (Singleton) ───────────────────────────────────────

/**
 * Service-role Supabase istemcisi — yalnızca sunucu taraflı işlemler için.
 * Bu istemci RLS'yi bypass eder; dikkatli kullanılmalı.
 */
export const supabaseAdmin: SupabaseClient = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

/**
 * Oturum açma işlemleri için tek kullanımlık istemci üretir.
 *
 * signInWithPassword, dönen oturumu istemcinin belleğine yazar ve sonraki tüm
 * sorgular o kullanıcının JWT'siyle gider. Bu yüzden supabaseAdmin üzerinde
 * ASLA oturum açılmamalıdır.
 */
export function createAuthClient(): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// ─── Auth Middleware ──────────────────────────────────────────────────────────

/**
 * Authorization: Bearer <token> başlığından JWT doğrular.
 * Başarılı doğrulama sonrasında req.user ve req.supabase set eder.
 *
 * Güvenlik Notları:
 * - Token Supabase tarafında doğrulanır (RS256 imza kontrolü)
 * - Kullanıcı-kapsüllü istemci RLS politikalarını etkinleştirir
 * - Hata mesajları kasıtlı olarak belirsizdir (bilgi sızıntısını önler)
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Yetkilendirme başlığı eksik veya geçersiz.',
      });
      return;
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Token boş olamaz.',
      });
      return;
    }

    // JWT'yi Supabase ile doğrula (RS256 imza kontrolü)
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
      logger.warn('Auth verification failed', {
        error: error?.message,
        ip: req.ip,
        path: req.path,
      });
      res.status(401).json({
        success: false,
        error: 'Geçersiz veya süresi dolmuş token.',
      });
      return;
    }

    // RLS politikaları için kullanıcı JWT'sine kilitli istemci oluştur
    const userSupabase = createClient(
      env.SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
        auth: { autoRefreshToken: false, persistSession: false },
      },
    );

    req.user = data.user;
    req.accessToken = token;
    req.supabase = userSupabase;

    next();
  } catch (err) {
    logger.error('Auth middleware unexpected error', err);
    res.status(500).json({
      success: false,
      error: 'Kimlik doğrulama sırasında bir hata oluştu.',
    });
  }
}
