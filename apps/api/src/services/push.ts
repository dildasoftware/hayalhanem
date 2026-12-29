/**
 * @module services/push
 * Telefon bildirimi (Web Push). E-postadan bağımsızdır: alan adı ve mail servisi olmadan
 * da mektubun döndüğünü haber verir. Cihazı eklemek kullanıcının izni sayılır.
 */

import webpush from 'web-push';
import { env } from '../config/env';
import { supabaseAdmin } from '../middleware/auth';
import { logger } from '../utils/logger';

/** Adresi tarayıcı verir; sunucu yalnızca bilinen bildirim servislerine istek atar. */
const SERVICES =
  /^https:\/\/([\w-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;
export const isPushService = (endpoint: string): boolean => SERVICES.test(endpoint);

function setUp(): boolean {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return false;
  try {
    webpush.setVapidDetails(
      env.APP_URL.startsWith('https:') ? env.APP_URL : 'mailto:hayalhanem@example.com',
      env.VAPID_PUBLIC_KEY,
      env.VAPID_PRIVATE_KEY,
    );
    return true;
  } catch {
    // Hatalı anahtar bütün API'yi durdurmasın
    logger.error('VAPID anahtarları geçersiz, bildirim kapalı');
    return false;
  }
}
export const pushReady = setUp();

export interface PushMessage {
  title: string;
  body: string;
  /** Site içi adres */
  path: string;
  /** Aynı etiketli bildirim telefonda ikinci kez birikmez */
  tag: string;
}

/** Kullanıcının bütün cihazlarına gönderir. Asla hata fırlatmaz: asıl işi durdurmamalı. */
export async function sendPush(userId: string, message: PushMessage): Promise<void> {
  if (!pushReady) return;
  try {
    const { data, error } = await supabaseAdmin
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth')
      .eq('user_id', userId);
    if (error) throw error;

    await Promise.all(
      data.map(async ({ endpoint, p256dh, auth }) => {
        try {
          await webpush.sendNotification(
            { endpoint, keys: { p256dh, auth } },
            JSON.stringify(message),
            // Telefon kapalıysa üç gün boyunca bekletilir
            { TTL: 3 * 24 * 60 * 60, timeout: 10_000 },
          );
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          // İzin geri alınmış ya da uygulama silinmiş: cihaz artık yok
          if (status === 404 || status === 410)
            await supabaseAdmin
              .from('push_subscriptions')
              .delete()
              .eq('endpoint', endpoint);
          else logger.warn('Bildirim gönderilemedi', { userId, status });
        }
      }),
    );
  } catch (err) {
    logger.error('Failed to send push', err);
  }
}
