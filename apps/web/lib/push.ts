/**
 * @module lib/push
 * Bu cihazın telefon bildirimi aboneliği.
 */

import { fetchApi } from './api';
import { isDemoMode } from './supabase';

export type PushState =
  /** Tarayıcı desteklemiyor ya da sunucuda kapalı */
  | 'none'
  /** iPhone'da önce ana ekrana eklenmesi gerekir */
  | 'install'
  | 'blocked'
  | 'off'
  | 'on';

const current = async (): Promise<PushSubscription | null> =>
  (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription() ??
  null;

const save = (sub: PushSubscription, greet: boolean) => {
  const { endpoint, keys } = sub.toJSON();
  return fetchApi('/push', {
    method: 'POST',
    body: JSON.stringify({ endpoint, p256dh: keys!.p256dh, auth: keys!.auth, greet }),
  });
};

export async function readPush(): Promise<{ state: PushState; key: string | null }> {
  if (isDemoMode) return { state: 'none', key: null };
  const { data: key } = await fetchApi<{ data: string | null }>('/push/key');
  if (!key) return { state: 'none', key };
  const registration = await navigator.serviceWorker?.getRegistration();
  if (!registration?.pushManager || !('Notification' in window))
    return {
      state: /iPhone|iPad/.test(navigator.userAgent) ? 'install' : 'none',
      key,
    };
  if (Notification.permission === 'denied') return { state: 'blocked', key };
  const sub = await current();
  if (!sub) return { state: 'off', key };
  // Bu cihazda en son kim giriş yaptıysa bildirimler ona gelsin
  await save(sub, false);
  return { state: 'on', key };
}

/** Düğmeye basınca çağrılır; Safari izni yalnızca dokunuşla birlikte sorar. */
export async function turnOnPush(key: string): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';
  const registration = await navigator.serviceWorker.ready;
  const sub = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: key,
  });
  try {
    await save(sub, true);
  } catch (err) {
    await sub.unsubscribe();
    throw err;
  }
  return 'on';
}

/** Kapatırken ve çıkış yaparken: ortak cihazda başkasına bildirim gitmesin. */
export async function turnOffPush(): Promise<void> {
  const sub = await current();
  if (!sub) return;
  await fetchApi('/push', {
    method: 'DELETE',
    body: JSON.stringify({ endpoint: sub.endpoint }),
  }).catch(() => undefined);
  await sub.unsubscribe();
}
