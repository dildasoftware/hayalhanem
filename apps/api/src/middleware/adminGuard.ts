/**
 * @module middleware/adminGuard
 * Admin-only route'ları korur.
 *
 * SRP: Yalnızca admin yetki kontrolü sorumluluğunu üstlenir.
 *
 * Güvenlik Notu:
 * - user_metadata.role kullanıcı tarafından değiştirilebilir (GÜVENSİZ!)
 * - Yalnızca app_metadata.role (sunucu taraflı set edilir) ve ADMIN_EMAILS kullanılıyor.
 * - app_metadata yalnızca service_role veya Supabase Dashboard ile değiştirilebilir.
 *
 * Admin erişimi için gereksinimler (herhangi biri yeterli):
 *   1. user.app_metadata.role === 'admin'  (tercih edilen — sunucu taraflı)
 *   2. user.email env ADMIN_EMAILS listesinde  (fallback)
 *
 * Kullanım:
 *   router.use(authMiddleware, adminGuard);
 */

import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Çevre değişkeninden gelen admin email listesi.
 * Örnek: ADMIN_EMAILS="admin@example.com,super@example.com"
 */
const ADMIN_EMAILS: ReadonlySet<string> = new Set(
  (env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
);

/**
 * authMiddleware'den sonra zincire eklenir.
 * req.user yoksa 401, admin değilse 403 döner.
 */
export async function adminGuard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Kimlik doğrulaması yapılmamış.',
      });
      return;
    }

    // ✅ GÜVENLİ: Sadece app_metadata kullanılıyor (service_role tarafından set edilir)
    // ❌ user_metadata.role KULLANILMIYOR — kullanıcı tarafından değiştirilebilir
    const appRole = (user.app_metadata?.role as string | undefined) ?? '';
    const email = (user.email ?? '').toLowerCase();

    const isAdmin = appRole === 'admin' || ADMIN_EMAILS.has(email);

    if (!isAdmin) {
      logger.warn('Admin access denied', {
        userId: user.id,
        // Email'in sadece domain kısmını logla (KVKK)
        emailDomain: email.split('@')[1] ?? 'unknown',
      });
      res.status(403).json({
        success: false,
        error: 'Bu işlem için yetkiniz bulunmamaktadır.',
      });
      return;
    }

    logger.debug('Admin access granted', { userId: user.id });
    next();
  } catch (err) {
    logger.error('Admin guard unexpected error', err);
    res.status(500).json({
      success: false,
      error: 'Yetkilendirme kontrolü sırasında bir hata oluştu.',
    });
  }
}
