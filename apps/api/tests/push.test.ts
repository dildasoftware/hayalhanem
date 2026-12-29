import webpush from 'web-push';

const removed: string[] = [];
const devices = ['yasayan', 'silinmis', 'arizali'].map((n) => ({
  endpoint: `https://fcm.googleapis.com/fcm/send/${n}`,
  p256dh: 'p',
  auth: 'a',
}));
jest.mock('../src/middleware/auth', () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: async () => ({ data: devices, error: null }) }),
      delete: () => ({ eq: async (_c: string, v: string) => void removed.push(v) }),
    }),
  },
}));

const keys = webpush.generateVAPIDKeys();
process.env.VAPID_PUBLIC_KEY = keys.publicKey;
process.env.VAPID_PRIVATE_KEY = keys.privateKey;

import { limitsFor } from '@hayalhanem/shared';

test('ölen cihaz silinir, geçici arıza silmez, hata dışarı çıkmaz', async () => {
  const send = jest.spyOn(webpush, 'sendNotification').mockImplementation(async (s) => {
    if (s.endpoint.endsWith('silinmis')) throw { statusCode: 410 };
    if (s.endpoint.endsWith('arizali')) throw { statusCode: 500 };
    return {} as never;
  });
  const { sendPush, pushReady } = await import('../src/services/push');
  expect(pushReady).toBe(true);
  await sendPush('u', { title: 't', body: 'b', path: '/', tag: 'x' });
  expect(send).toHaveBeenCalledTimes(3);
  expect(removed).toEqual(['https://fcm.googleapis.com/fcm/send/silinmis']);
});

test('sunucu yalnızca bilinen bildirim servislerine istek atar', async () => {
  const { isPushService } = await import('../src/services/push');
  for (const ok of [
    'https://fcm.googleapis.com/fcm/send/a',
    'https://updates.push.services.mozilla.com/wpush/v2/a',
    'https://web.push.apple.com/a',
    'https://wns2-by3p.notify.windows.com/w/?token=a',
  ])
    expect(isPushService(ok)).toBe(true);
  for (const bad of [
    'http://fcm.googleapis.com/a',
    'https://evil.com/fcm.googleapis.com/',
    'https://fcm.googleapis.com.evil.com/',
    'https://evilfcm.googleapis.com/',
    'https://169.254.169.254/latest',
    'https://x@evil.com/.push.apple.com/',
  ])
    expect(isPushService(bad)).toBe(false);
});

test('satış kapalıyken ücretsiz plan sınırsız, açıkken sınırlı', () => {
  expect(limitsFor('free', false).maxDreams).toBe(Infinity);
  expect(limitsFor('free', false).reminderIntervals).toEqual([0, 1, 3, 6, 12]);
  expect(limitsFor('free', true).maxDreams).toBe(3);
  expect(limitsFor('oak', false).aiAnalysis).toBe(true);
});
